using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatientApi.DTOs;
using PatientApi.Entities;
using PatientApi.Services;

namespace PatientApi.Controllers;

[ApiController]
[Authorize(Policy = "AccessPatientApi")]
[Route("api/conditions")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public sealed class ConditionController(ConditionService conditionService)
    : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ConditionResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ConditionResponse>>> GetConditions(
        CancellationToken cancellationToken)
    {
        var conditions = await conditionService.GetAllAsync(cancellationToken);
        return Ok(conditions.Select(MapToResponse).ToList());
    }

    private static ConditionResponse MapToResponse(Condition condition) =>
        new(condition.Id, condition.Name);
}
