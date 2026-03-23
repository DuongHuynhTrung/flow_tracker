using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/analytics")]
public class AnalyticsController : ControllerBase
{
    private readonly AnalyticsService _analyticsService;

    public AnalyticsController(AnalyticsService analyticsService)
    {
        _analyticsService = analyticsService;
    }

    [HttpGet("weekly")]
    public async Task<IActionResult> GetWeeklyAnalytics()
    {
        var data = await _analyticsService.GetWeeklyAnalyticsAsync();
        return Ok(data);
    }

    [HttpGet("daily-summary")]
    public async Task<IActionResult> GetDailySummary([FromQuery] string? date)
    {
        DateOnly parsedDate;
        if (date is not null)
        {
            if (!DateOnly.TryParseExact(date, "yyyy-MM-dd", out parsedDate))
                return BadRequest(new { error = "Invalid date format. Use yyyy-MM-dd." });
        }
        else
        {
            parsedDate = DateOnly.FromDateTime(DateTime.UtcNow);
        }

        var summary = await _analyticsService.GetDailySummaryAsync(parsedDate);
        return Ok(summary);
    }
}
