namespace PatientApi.Entities;

public class Patient
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string? Name { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public List<Condition> Conditions { get; set; } = [];
}
