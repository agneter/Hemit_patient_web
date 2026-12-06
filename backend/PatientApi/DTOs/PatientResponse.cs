namespace PatientApi.DTOs;

public record PatientResponse(
    Guid Id,
    string? Name,
    DateOnly? DateOfBirth,
    List<ConditionResponse> Conditions);

public record ConditionResponse(Guid Id, string? Name);
