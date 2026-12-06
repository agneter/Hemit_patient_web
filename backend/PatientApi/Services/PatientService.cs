using Microsoft.EntityFrameworkCore;
using PatientApi.Data;
using PatientApi.DTOs;
using PatientApi.Entities;

namespace PatientApi.Services;

public class PatientService(PatientDbContext dbContext)
{
    public async Task<Patient?> CreatePatient(CreatePatientRequest request)
    {
        var conditionIds = request.ConditionIds.Distinct().ToArray();
        var conditions = await dbContext.Conditions
            .Where(condition => conditionIds.Contains(condition.Id))
            .ToListAsync();

        if (conditions.Count != conditionIds.Length)
        {
            return null;
        }

        var patient = new Patient
        {
            Name = request.Name,
            DateOfBirth = request.DateOfBirth
        };
        patient.Conditions.AddRange(conditions);

        dbContext.Patients.Add(patient);
        await dbContext.SaveChangesAsync();
        return patient;
    }

    public async Task<(Patient? Patient, bool InvalidConditionIds)> UpdatePatientConditions(
        Guid id,
        List<Guid> requestedConditionIds)
    {
        var patient = await dbContext.Patients
            .Include(patient => patient.Conditions)
            .FirstOrDefaultAsync(patient => patient.Id == id);

        if (patient is null)
        {
            return (null, false);
        }

        var conditionIds = requestedConditionIds.Distinct().ToArray();
        var conditions = await dbContext.Conditions
            .Where(condition => conditionIds.Contains(condition.Id))
            .ToListAsync();

        if (conditions.Count != conditionIds.Length)
        {
            return (null, true);
        }

        patient.Conditions.Clear();
        patient.Conditions.AddRange(conditions);
        await dbContext.SaveChangesAsync();

        return (patient, false);
    }

    public async Task<bool> DeletePatient(Guid id)
    {
        var patient = await dbContext.Patients
            .FirstOrDefaultAsync(patient => patient.Id == id);

        if (patient is null)
        {
            return false;
        }

        dbContext.Patients.Remove(patient);
        await dbContext.SaveChangesAsync();
        return true;
    }

    public Task<List<Patient>> GetAllPatients() =>
        dbContext.Patients
            .AsNoTracking()
            .Include(patient => patient.Conditions)
            .OrderBy(patient => patient.Name)
            .ToListAsync();

    public Task<Patient?> GetPatientById(Guid id) =>
        dbContext.Patients
            .AsNoTracking()
            .Include(patient => patient.Conditions)
            .FirstOrDefaultAsync(patient => patient.Id == id);
}
