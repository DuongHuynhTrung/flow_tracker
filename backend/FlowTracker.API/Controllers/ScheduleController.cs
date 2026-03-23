using FlowTracker.Application.DTOs;
using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/schedule")]
public class ScheduleController : ControllerBase
{
    private readonly ScheduleService _scheduleService;

    public ScheduleController(ScheduleService scheduleService)
    {
        _scheduleService = scheduleService;
    }

    [HttpGet("blocks")]
    public async Task<IActionResult> GetBlocks()
    {
        var blocks = await _scheduleService.GetAllBlocksAsync();
        return Ok(blocks);
    }

    [HttpPost("blocks")]
    public async Task<IActionResult> CreateBlock([FromBody] CreateScheduleBlockDto dto)
    {
        var block = await _scheduleService.CreateBlockAsync(dto);
        return CreatedAtAction(nameof(GetBlocks), new { id = block.Id }, block);
    }

    [HttpPut("blocks/{id:guid}")]
    public async Task<IActionResult> UpdateBlock(Guid id, [FromBody] UpdateScheduleBlockDto dto)
    {
        var block = await _scheduleService.UpdateBlockAsync(id, dto);
        if (block is null) return NotFound();
        return Ok(block);
    }

    [HttpDelete("blocks/{id:guid}")]
    public async Task<IActionResult> DeleteBlock(Guid id)
    {
        var deleted = await _scheduleService.DeleteBlockAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
