using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/streak")]
public class StreakController : ControllerBase
{
    private readonly StreakService _streakService;

    public StreakController(StreakService streakService)
    {
        _streakService = streakService;
    }

    [HttpGet]
    public async Task<IActionResult> GetStreak()
    {
        var streak = await _streakService.GetStreakAsync();
        return Ok(streak);
    }
}
