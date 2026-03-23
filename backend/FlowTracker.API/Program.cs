using System.Threading.RateLimiting;
using FlowTracker.Application.Interfaces;
using FlowTracker.Application.Services;
using FlowTracker.Infrastructure.Data;
using FlowTracker.Infrastructure.Repositories;
using FlowTracker.API.Middleware;
using Microsoft.EntityFrameworkCore;
// New repositories for dynamic schedule configuration
// (TemplateRepository, WeeklyScheduleRepository, DayTemplateAssignmentRepository are resolved by DI)

var builder = WebApplication.CreateBuilder(args);

// ── Database ────────────────────────────────────────────────────────────────
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Connection string 'DefaultConnection' is not configured. " +
        "Set ConnectionStrings__DefaultConnection environment variable.");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// ── Repositories ─────────────────────────────────────────────────────────────
builder.Services.AddScoped<IScheduleBlockRepository, ScheduleBlockRepository>();
builder.Services.AddScoped<IDailyLogRepository, DailyLogRepository>();
builder.Services.AddScoped<IStreakRepository, StreakRepository>();
builder.Services.AddScoped<IBadgeRepository, BadgeRepository>();
builder.Services.AddScoped<ITemplateRepository, TemplateRepository>();
builder.Services.AddScoped<IWeeklyScheduleRepository, WeeklyScheduleRepository>();
builder.Services.AddScoped<IDayTemplateAssignmentRepository, DayTemplateAssignmentRepository>();

// ── Services ──────────────────────────────────────────────────────────────────
builder.Services.AddScoped<WeeklyScheduleService>();
builder.Services.AddScoped<ScheduleService>();
builder.Services.AddScoped<DailyLogService>();
builder.Services.AddScoped<StreakService>();
builder.Services.AddScoped<BadgeService>();
builder.Services.AddScoped<AnalyticsService>();
builder.Services.AddScoped<TemplateService>();

// ── CORS ──────────────────────────────────────────────────────────────────────
// Read allowed origins from config; require at least one to be set in non-dev
var allowedOriginsRaw = builder.Configuration["Cors:AllowedOrigins"] ?? "";
var allowedOrigins = allowedOriginsRaw
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    .Where(o => !string.IsNullOrWhiteSpace(o))
    .ToArray();

if (!builder.Environment.IsDevelopment() && allowedOrigins.Length == 0)
    throw new InvalidOperationException(
        "Cors:AllowedOrigins must be configured in production. " +
        "Set the Cors__AllowedOrigins environment variable.");

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        var corsBuilder = allowedOrigins.Length > 0
            ? policy.WithOrigins(allowedOrigins)
            : policy.WithOrigins("http://localhost:3000"); // safe dev fallback only

        corsBuilder
            .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            .WithHeaders("Content-Type", "Authorization", "X-Requested-With")
            .SetPreflightMaxAge(TimeSpan.FromMinutes(10));
    });
});

// ── Rate Limiting ─────────────────────────────────────────────────────────────
builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 120,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 10
            }));

    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
});

// ── Controllers + Swagger ─────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "Flow-Tracker API", Version = "v1" });
});

// ── Health checks ─────────────────────────────────────────────────────────────
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>();

var app = builder.Build();

// ── Database migration + seed ─────────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        await DbSeeder.SeedAsync(context, logger);
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Error during database migration/seeding");
        throw; // fail fast on startup — don't run with broken DB
    }
}

// ── Middleware pipeline ───────────────────────────────────────────────────────
app.UseMiddleware<ExceptionMiddleware>();

// Security headers
app.Use(async (context, next) =>
{
    context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Append("X-Frame-Options", "DENY");
    context.Response.Headers.Append("X-XSS-Protection", "1; mode=block");
    context.Response.Headers.Append("Referrer-Policy", "strict-origin-when-cross-origin");
    context.Response.Headers.Append("Permissions-Policy", "geolocation=(), camera=(), microphone=()");
    await next();
});

// Swagger only in Development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "Flow-Tracker API v1"));
}

app.UseCors();
app.UseRateLimiter();
app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
