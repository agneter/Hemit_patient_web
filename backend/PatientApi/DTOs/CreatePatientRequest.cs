using System.ComponentModel.DataAnnotations;

namespace PatientApi.DTOs;

public record CreatePatientRequest(
    [property: Required]
    [StringLength(100)]
    string? Name,
    DateOnly? DateOfBirth,
    List<Guid> ConditionIds
);