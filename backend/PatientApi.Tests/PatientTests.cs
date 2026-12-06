using System.Globalization;
using PatientApi.Entities;

namespace PatientApi.Tests;

public sealed class PatientTests
{
    [Theory]
    [InlineData("1990-04-03", "2020-04-02", 29)]
    [InlineData("1990-04-03", "2020-04-03", 30)]
    [InlineData("2000-02-29", "2021-02-28", 20)]
    [InlineData("2000-02-29", "2021-03-01", 21)]
    public void CalculateAge_ReturnsAgeAsOfDate(
        string dateOfBirth,
        string asOfDate,
        int expectedAge)
    {
        var patient = new Patient
        {
            DateOfBirth = ParseDate(dateOfBirth)
        };

        Assert.Equal(expectedAge, patient.CalculateAge(ParseDate(asOfDate)));
    }

    [Fact]
    public void CalculateAge_ReturnsNullWhenDateOfBirthIsMissing()
    {
        var patient = new Patient();

        Assert.Null(patient.CalculateAge(ParseDate("2020-01-01")));
    }

    [Fact]
    public void CalculateAge_ReturnsNullWhenDateOfBirthIsInTheFuture()
    {
        var patient = new Patient
        {
            DateOfBirth = ParseDate("2020-01-02")
        };

        Assert.Null(patient.CalculateAge(ParseDate("2020-01-01")));
    }

    private static DateOnly ParseDate(string value) =>
        DateOnly.ParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture);
}
