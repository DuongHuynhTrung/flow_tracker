using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/badges")]
public class BadgesController : ControllerBase
{
    private readonly BadgeService _badgeService;

    public BadgesController(BadgeService badgeService)
    {
        _badgeService = badgeService;
    }

    [HttpGet]
    public async Task<IActionResult> GetBadges()
    {
        var badges = await _badgeService.GetAllBadgesAsync();
        return Ok(badges);
    }
}
