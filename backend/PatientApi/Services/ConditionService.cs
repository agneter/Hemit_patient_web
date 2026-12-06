using Microsoft.EntityFrameworkCore;
using PatientApi.Data;
using PatientApi.Entities;

namespace PatientApi.Services;

public sealed class ConditionService(PatientDbContext dbContext)
{
    public Task<List<Condition>> GetAllAsync(CancellationToken cancellationToken) =>
        dbContext.Conditions
            .AsNoTracking()
            .OrderBy(condition => condition.Name)
            .ToListAsync(cancellationToken);
}
