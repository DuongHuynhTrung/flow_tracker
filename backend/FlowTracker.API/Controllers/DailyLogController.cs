using FlowTracker.Application.DTOs;
using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/daily-log")]
public class DailyLogController : ControllerBase
{
    private readonly DailyLogService _dailyLogService;
    private readonly ScheduleService _scheduleService;

    public DailyLogController(DailyLogService dailyLogService, ScheduleService scheduleService)
    {
        _dailyLogService = dailyLogService;
        _scheduleService = scheduleService;
    }

    [HttpGet]
    public async Task<IActionResult> GetDailyLog([FromQuery] string? date)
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

        await _scheduleService.EnsureDailyLogsForDateAsync(parsedDate);
        var logs = await _dailyLogService.GetByDateAsync(parsedDate);
        return Ok(logs);
    }

    [HttpPatch("{id:guid}/complete")]
    public async Task<IActionResult> CompleteBlock(Guid id)
    {
        var (log, newBadges) = await _dailyLogService.CompleteBlockAsync(id);
        if (log is null) return NotFound();

        return Ok(new
        {
            log,
            newBadges = newBadges.Select(b => new BadgeDto
            {
                Id = b.Id,
                Name = b.Name,
                Description = b.Description,
                IconEmoji = b.IconEmoji,
                RequiredStreak = b.RequiredStreak,
                IsUnlocked = b.IsUnlocked,
                UnlockedAt = b.UnlockedAt
            })
        });
    }

    [HttpPatch("{id:guid}/uncomplete")]
    public async Task<IActionResult> UncompleteBlock(Guid id)
    {
        var log = await _dailyLogService.UncompleteBlockAsync(id);
        if (log is null) return NotFound();
        return Ok(log);
    }
}
