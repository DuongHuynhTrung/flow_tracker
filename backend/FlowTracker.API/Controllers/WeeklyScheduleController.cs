using FlowTracker.Application.DTOs;
using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/weekly-schedule")]
public class WeeklyScheduleController : ControllerBase
{
    private readonly WeeklyScheduleService _weeklyService;

    public WeeklyScheduleController(WeeklyScheduleService weeklyService)
    {
        _weeklyService = weeklyService;
    }

    [HttpGet]
    public async Task<IActionResult> GetWeeklySchedule()
    {
        var schedule = await _weeklyService.GetWeeklyScheduleAsync();
        return Ok(schedule);
    }

    [HttpPut]
    public async Task<IActionResult> UpdateDayAssignment([FromBody] UpdateWeeklyScheduleRequest request)
    {
        await _weeklyService.UpdateDayAssignmentAsync(request);
        return Ok(new { message = "Weekly schedule updated." });
    }

    [HttpGet("today")]
    public async Task<IActionResult> GetTodayTemplate()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var template = await _weeklyService.GetTemplateForDateAsync(today);
        if (template is null) return NoContent();
        return Ok(template);
    }
}
