using Microsoft.EntityFrameworkCore;
using PatientApi.Entities;

namespace PatientApi.Data;

public class PatientDbContext(DbContextOptions<PatientDbContext> options)
    : DbContext(options)
{
    public DbSet<Patient> Patients => Set<Patient>();

    public DbSet<Condition> Conditions => Set<Condition>();
}
