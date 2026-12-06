namespace PatientApi.DTOs;

/// <summary>Request to replace the conditions assigned to a patient.</summary>
public record UpdatePatientConditionsRequest(List<Guid> ConditionIds);
