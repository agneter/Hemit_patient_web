using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatientApi.DTOs;
using PatientApi.Entities;
using PatientApi.Services;

namespace PatientApi.Controllers;

[ApiController]
[Authorize(Policy = "AccessPatientApi")]
[Route("api/patients")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class PatientController : ControllerBase
{
    private readonly PatientService _patientService;

    public PatientController(PatientService patientService)
    {
        _patientService = patientService;
    }

    [HttpPost]
    [ProducesResponseType(typeof(PatientResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(string), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PatientResponse>> CreatePatient(
        [FromBody] CreatePatientRequest request)
    {
        if (request.DateOfBirth is DateOnly dateOfBirth)
        {
            var age = new Patient { DateOfBirth = dateOfBirth }.CalculateAge();
            if (age is null || age > Patient.MaximumAge)
            {
                return BadRequest(
                    $"Date of birth must be valid and no more than {Patient.MaximumAge} years ago.");
            }
        }

        var createdPatient = await _patientService.CreatePatient(request);
        if (createdPatient is null)
        {
            return BadRequest("One or more condition IDs do not exist.");
        }

        var response = MapToResponse(createdPatient);
        return CreatedAtAction(nameof(GetPatientById), new { id = response.Id }, response);
    }

    [HttpGet]
    [ProducesResponseType(typeof(List<PatientResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<PatientResponse>>> GetAllPatients()
    {
        var patients = await _patientService.GetAllPatients();
        return Ok(patients.Select(MapToResponse).ToList());
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(PatientResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PatientResponse>> GetPatientById(Guid id)
    {
        var patient = await _patientService.GetPatientById(id);
        if (patient == null)
        {
            return NotFound();
        }
        return Ok(MapToResponse(patient));
    }

    [HttpPut("{id:guid}/conditions")]
    [ProducesResponseType(typeof(PatientResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(string), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PatientResponse>> UpdatePatientConditions(
        Guid id,
        [FromBody] UpdatePatientConditionsRequest request)
    {
        var (patient, invalidConditionIds) = await _patientService.UpdatePatientConditions(
            id,
            request.ConditionIds);

        if (invalidConditionIds)
        {
            return BadRequest("One or more condition IDs do not exist.");
        }

        if (patient is null)
        {
            return NotFound();
        }

        return Ok(MapToResponse(patient));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeletePatient(Guid id)
    {
        var deleted = await _patientService.DeletePatient(id);
        return deleted ? NoContent() : NotFound();
    }

    private static PatientResponse MapToResponse(Patient patient) =>
        new(
            patient.Id,
            patient.Name,
            patient.DateOfBirth,
            patient.CalculateAge(),
            patient.Conditions
                .Select(condition => new ConditionResponse(condition.Id, condition.Name))
                .ToList());
}