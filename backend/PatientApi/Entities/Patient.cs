namespace PatientApi.Entities;

public class Patient
{
    public const int MaximumAge = 130;

    public Guid Id { get; set; } = Guid.NewGuid();

    public string? Name { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public List<Condition> Conditions { get; set; } = [];

    public int? CalculateAge(DateOnly? asOfDate = null)
    {
        if (DateOfBirth is not DateOnly dateOfBirth)
        {
            return null;
        }

        var today = asOfDate ?? DateOnly.FromDateTime(DateTime.Today);
        if (dateOfBirth > today)
        {
            return null;
        }

        var age = today.Year - dateOfBirth.Year;
        if (dateOfBirth > today.AddYears(-age))
        {
            age--;
        }

        return age;
    }
}
