using System.ComponentModel.DataAnnotations;

namespace PatientApi.DTOs;

public record CreatePatientRequest
{
    public required string Name { get; init; }

    public required DateOnly? DateOfBirth { get; init; }

    public required List<Guid> ConditionIds { get; init; }
}
