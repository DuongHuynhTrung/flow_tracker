using FlowTracker.Application.DTOs;
using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/blocks")]
public class BlocksController : ControllerBase
{
    private readonly ScheduleService _scheduleService;

    public BlocksController(ScheduleService scheduleService)
    {
        _scheduleService = scheduleService;
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateBlock(Guid id, [FromBody] UpdateScheduleBlockDto dto)
    {
        var block = await _scheduleService.UpdateBlockAsync(id, dto);
        if (block is null) return NotFound();
        return Ok(block);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteBlock(Guid id)
    {
        var deleted = await _scheduleService.DeleteBlockAsync(id);
        if (!deleted) return NotFound(new { message = "Block not found or it is the last block in the template." });
        return NoContent();
    }

    [HttpPatch("reorder")]
    public async Task<IActionResult> ReorderBlocks([FromBody] ReorderBlocksRequest request)
    {
        await _scheduleService.ReorderBlocksAsync(request);
        return Ok(new { message = "Blocks reordered successfully." });
    }
}
