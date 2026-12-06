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
