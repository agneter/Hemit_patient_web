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

    public void Dispose()
    {
        _dbContext.Dispose();
        _connection.Dispose();
    }
}
