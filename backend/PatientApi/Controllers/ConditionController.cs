using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatientApi.DTOs;
using PatientApi.Entities;
using PatientApi.Services;

namespace PatientApi.Controllers;

[ApiController]
[Authorize(Policy = "AccessPatientApi")]
[Route("api/conditions")]
public sealed class ConditionController(ConditionService conditionService)
    : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ConditionResponse>>> GetConditions(
        CancellationToken cancellationToken)
    {
        var conditions = await conditionService.GetAllAsync(cancellationToken);
        return Ok(conditions.Select(MapToResponse).ToList());
    }

    private static ConditionResponse MapToResponse(Condition condition) =>
        new(condition.Id, condition.Name);
}
