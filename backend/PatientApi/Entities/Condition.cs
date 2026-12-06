namespace PatientApi.Entities;

public class Condition
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string? Name { get; set; }

    public List<Patient> Patients { get; set; } = [];
}
