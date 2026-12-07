using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PatientApi.Data;
using PatientApi.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddScoped<PatientService>();
builder.Services.AddScoped<ConditionService>();

builder.Services.AddControllers();

var authenticationConfiguration = builder.Configuration.GetSection("Authentication");
var authority = authenticationConfiguration["Authority"]
    ?? throw new InvalidOperationException("Authentication authority was not configured.");
var validAudiences = authenticationConfiguration
    .GetSection("ValidAudiences")
    .Get<string[]>()
    ?? throw new InvalidOperationException("Authentication valid audiences were not configured.");
if (validAudiences.Length == 0)
{
    throw new InvalidOperationException("At least one authentication audience must be configured.");
}

var scopeClaimType = authenticationConfiguration["ScopeClaimType"]
    ?? throw new InvalidOperationException("Authentication scope claim type was not configured.");
var requiredScope = authenticationConfiguration["RequiredScope"]
    ?? throw new InvalidOperationException("Authentication required scope was not configured.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.Authority = authority;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidAudiences = validAudiences,
            ValidIssuer = authority
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AccessPatientApi", policy =>
        policy
            .RequireAuthenticatedUser()
            .RequireAssertion(context =>
                context.User.FindFirst(scopeClaimType)?.Value
                    .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                    .Contains(requiredScope) == true));
});

var connectionString = builder.Configuration.GetConnectionString("PatientDatabase")
    ?? throw new InvalidOperationException(
        "Connection string 'PatientDatabase' was not configured.");

builder.Services.AddDbContext<PatientDbContext>(options =>
    options.UseSqlite(connectionString));

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    await using var scope = app.Services.CreateAsyncScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<PatientDbContext>();
    await dbContext.Database.EnsureCreatedAsync();
    await PatientDbSeeder.SeedConditionsAsync(dbContext);
}

app.UseHttpsRedirection();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
