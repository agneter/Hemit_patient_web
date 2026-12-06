using Microsoft.EntityFrameworkCore;
using PatientApi.Entities;

namespace PatientApi.Data;

public static class PatientDbSeeder
{
    private static readonly (Guid Id, string Name)[] SeedConditions =
    [
        (new Guid("10000000-0000-4000-8000-000000000001"), "Hypertensjon"),
        (new Guid("10000000-0000-4000-8000-000000000002"), "Diabetes type 2"),
        (new Guid("10000000-0000-4000-8000-000000000003"), "Astma"),
        (new Guid("10000000-0000-4000-8000-000000000004"), "Kronisk obstruktiv lungesykdom (KOLS)"),
        (new Guid("10000000-0000-4000-8000-000000000005"), "Hypotyreose"),
        (new Guid("10000000-0000-4000-8000-000000000006"), "Atrieflimmer"),
        (new Guid("10000000-0000-4000-8000-000000000007"), "Artrose"),
        (new Guid("10000000-0000-4000-8000-000000000008"), "Migrene"),
        (new Guid("10000000-0000-4000-8000-000000000009"), "Depresjon"),
        (new Guid("10000000-0000-4000-8000-000000000010"), "Influensa"),
    ];

    public static async Task SeedConditionsAsync(PatientDbContext dbContext)
    {
        var seedIds = SeedConditions.Select(condition => condition.Id).ToArray();
        var existingIds = await dbContext.Conditions
            .Where(condition => seedIds.Contains(condition.Id))
            .Select(condition => condition.Id)
            .ToHashSetAsync();

        // Skip existing IDs so seeding can safely run at every startup.
        var missingConditions = SeedConditions
            .Where(condition => !existingIds.Contains(condition.Id))
            .Select(condition => new Condition
            {
                Id = condition.Id,
                Name = condition.Name,
            })
            .ToArray();

        if (missingConditions.Length == 0) return;

        dbContext.Conditions.AddRange(missingConditions);
        await dbContext.SaveChangesAsync();
    }
}
