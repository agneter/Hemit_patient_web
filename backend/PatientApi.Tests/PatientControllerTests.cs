using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using PatientApi.Controllers;
using PatientApi.Data;
using PatientApi.DTOs;
using PatientApi.Entities;
using PatientApi.Services;

namespace PatientApi.Tests;

public sealed class PatientControllerTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly PatientDbContext _dbContext;
    private readonly PatientController _controller;

    public PatientControllerTests()
    {
        _connection = new SqliteConnection("Data Source=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<PatientDbContext>()
            .UseSqlite(_connection)
            .Options;
        _dbContext = new PatientDbContext(options);
        _dbContext.Database.EnsureCreated();
        _controller = new PatientController(new PatientService(_dbContext));
    }

    [Fact]
    public async Task CreatePatient_WithValidConditionReturnsCreatedPatient()
    {
        var condition = new Condition { Name = "Asthma" };
        _dbContext.Conditions.Add(condition);
        await _dbContext.SaveChangesAsync();

        var dateOfBirth = new DateOnly(1990, 4, 3);
        var expectedAge = new Patient { DateOfBirth = dateOfBirth }.CalculateAge();
        var result = await _controller.CreatePatient(
            new CreatePatientRequest
            {
                Name = "Test Patient",
                DateOfBirth = dateOfBirth,
                ConditionIds = [condition.Id]
            });

        var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(nameof(PatientController.GetPatientById), createdResult.ActionName);

        var response = Assert.IsType<PatientResponse>(createdResult.Value);
        Assert.Equal("Test Patient", response.Name);
        Assert.Equal(dateOfBirth, response.DateOfBirth);
        Assert.Equal(expectedAge, response.Age);
        Assert.Equal([condition.Id], response.Conditions.Select(item => item.Id));
        Assert.Single(await _dbContext.Patients.ToListAsync());
    }

    [Fact]
    public async Task CreatePatient_WithUnknownConditionReturnsBadRequest()
    {
        var result = await _controller.CreatePatient(
            new CreatePatientRequest
            {
                Name = "Test Patient",
                DateOfBirth = new DateOnly(1990, 4, 3),
                ConditionIds = [Guid.NewGuid()]
            });

        var badRequest = Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Equal("One or more condition IDs do not exist.", badRequest.Value);
        Assert.Empty(await _dbContext.Patients.ToListAsync());
    }

    [Fact]
    public void CreatePatientRequest_WithMissingDateOfBirthFailsValidation()
    {
        var request = new CreatePatientRequest
        {
            Name = "Test Patient",
            DateOfBirth = null,
            ConditionIds = []
        };
        var validationResults = new List<ValidationResult>();

        var isValid = Validator.TryValidateObject(
            request,
            new ValidationContext(request),
            validationResults,
            validateAllProperties: true);

        Assert.False(isValid);
        Assert.Contains(
            validationResults,
            result => result.MemberNames.Contains(nameof(CreatePatientRequest.DateOfBirth)));
    }

    [Fact]
    public async Task CreatePatient_WithFutureDateOfBirthReturnsBadRequest()
    {
        var tomorrow = DateOnly.FromDateTime(DateTime.Today).AddDays(1);

        var result = await _controller.CreatePatient(
            new CreatePatientRequest
            {
                Name = "Test Patient",
                DateOfBirth = tomorrow,
                ConditionIds = []
            });

        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(await _dbContext.Patients.ToListAsync());
    }

    [Fact]
    public async Task CreatePatient_WithDateOfBirthOverMaximumAgeReturnsBadRequest()
    {
        var dateOfBirth = DateOnly.FromDateTime(DateTime.Today)
            .AddYears(-(Patient.MaximumAge + 1));

        var result = await _controller.CreatePatient(
            new CreatePatientRequest
            {
                Name = "Test Patient",
                DateOfBirth = dateOfBirth,
                ConditionIds = []
            });

        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(await _dbContext.Patients.ToListAsync());
    }

    [Fact]
    public async Task UpdatePatientConditions_ReplacesExistingConditions()
    {
        var existingCondition = new Condition { Name = "Existing" };
        var newCondition = new Condition { Name = "New" };
        var patient = new Patient
        {
            Name = "Test Patient",
            Conditions = [existingCondition]
        };
        _dbContext.Patients.Add(patient);
        _dbContext.Conditions.Add(newCondition);
        await _dbContext.SaveChangesAsync();

        var result = await _controller.UpdatePatientConditions(
            patient.Id,
            new UpdatePatientConditionsRequest([newCondition.Id]));

        var response = Assert.IsType<PatientResponse>(
            Assert.IsType<OkObjectResult>(result.Result).Value);
        Assert.Equal([newCondition.Id], response.Conditions.Select(condition => condition.Id));

        var savedPatient = await _dbContext.Patients
            .Include(item => item.Conditions)
            .SingleAsync(item => item.Id == patient.Id);
        Assert.Equal([newCondition.Id], savedPatient.Conditions.Select(condition => condition.Id));
    }

    [Fact]
    public async Task UpdatePatientConditions_WithEmptyListRemovesAllConditions()
    {
        var patient = new Patient
        {
            Name = "Test Patient",
            Conditions = [new Condition { Name = "Existing" }]
        };
        _dbContext.Patients.Add(patient);
        await _dbContext.SaveChangesAsync();

        var result = await _controller.UpdatePatientConditions(
            patient.Id,
            new UpdatePatientConditionsRequest([]));

        var response = Assert.IsType<PatientResponse>(
            Assert.IsType<OkObjectResult>(result.Result).Value);
        Assert.Empty(response.Conditions);
    }

    [Fact]
    public async Task UpdatePatientConditions_WithUnknownConditionReturnsBadRequest()
    {
        var existingCondition = new Condition { Name = "Existing" };
        var patient = new Patient
        {
            Name = "Test Patient",
            Conditions = [existingCondition]
        };
        _dbContext.Patients.Add(patient);
        await _dbContext.SaveChangesAsync();

        var result = await _controller.UpdatePatientConditions(
            patient.Id,
            new UpdatePatientConditionsRequest([Guid.NewGuid()]));

        Assert.IsType<BadRequestObjectResult>(result.Result);
        var savedPatient = await _dbContext.Patients
            .Include(item => item.Conditions)
            .SingleAsync(item => item.Id == patient.Id);
        Assert.Equal(existingCondition.Id, Assert.Single(savedPatient.Conditions).Id);
    }

    [Fact]
    public async Task UpdatePatientConditions_WithUnknownPatientReturnsNotFound()
    {
        var result = await _controller.UpdatePatientConditions(
            Guid.NewGuid(),
            new UpdatePatientConditionsRequest([]));

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task DeletePatient_WithExistingPatientReturnsNoContentAndRemovesPatient()
    {
        var condition = new Condition { Name = "Existing" };
        var patient = new Patient
        {
            Name = "Test Patient",
            Conditions = [condition]
        };
        _dbContext.Patients.Add(patient);
        await _dbContext.SaveChangesAsync();

        var result = await _controller.DeletePatient(patient.Id);

        Assert.IsType<NoContentResult>(result);
        Assert.False(await _dbContext.Patients.AnyAsync(item => item.Id == patient.Id));
        Assert.True(await _dbContext.Conditions.AnyAsync(item => item.Id == condition.Id));
    }

    [Fact]
    public async Task DeletePatient_WithUnknownPatientReturnsNotFound()
    {
        var result = await _controller.DeletePatient(Guid.NewGuid());

        Assert.IsType<NotFoundResult>(result);
    }

    public void Dispose()
    {
        _dbContext.Dispose();
        _connection.Dispose();
    }
}
