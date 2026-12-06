namespace PatientApi.DTOs;

public record CreatePatientRequest(
    string? Name,
    DateOnly? DateOfBirth,
    List<Guid> ConditionIds
);