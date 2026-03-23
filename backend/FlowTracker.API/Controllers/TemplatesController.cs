using FlowTracker.Application.DTOs;
using FlowTracker.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace FlowTracker.API.Controllers;

[ApiController]
[Route("api/templates")]
public class TemplatesController : ControllerBase
{
    private readonly TemplateService _templateService;
    private readonly ScheduleService _scheduleService;

    public TemplatesController(TemplateService templateService, ScheduleService scheduleService)
    {
        _templateService = templateService;
        _scheduleService = scheduleService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var templates = await _templateService.GetAllTemplatesAsync();
        return Ok(templates);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var template = await _templateService.GetTemplateByIdAsync(id);
        if (template is null) return NotFound();
        return Ok(template);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTemplateRequest request)
    {
        var (dto, error) = await _templateService.CreateTemplateAsync(request);
        if (error is not null) return Conflict(new { message = error });
        return CreatedAtAction(nameof(GetById), new { id = dto!.Id }, dto);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTemplateRequest request)
    {
        var (dto, error) = await _templateService.UpdateTemplateAsync(id, request);
        if (error is not null) return Conflict(new { message = error });
        if (dto is null) return NotFound();
        return Ok(dto);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await _templateService.DeleteTemplateAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpPost("{id:guid}/set-default")]
    public async Task<IActionResult> SetDefault(Guid id)
    {
        var template = await _templateService.GetTemplateByIdAsync(id);
        if (template is null) return NotFound();
        await _templateService.SetDefaultTemplateAsync(id);
        return Ok(new { message = "Default template updated." });
    }

    [HttpPost("{id:guid}/duplicate")]
    public async Task<IActionResult> Duplicate(Guid id)
    {
        var copy = await _templateService.DuplicateTemplateAsync(id);
        if (copy is null) return NotFound();
        return CreatedAtAction(nameof(GetById), new { id = copy.Id }, copy);
    }

    [HttpGet("{templateId:guid}/blocks")]
    public async Task<IActionResult> GetBlocks(Guid templateId)
    {
        var blocks = await _scheduleService.GetBlocksByTemplateAsync(templateId);
        return Ok(blocks);
    }

    [HttpPost("{templateId:guid}/blocks")]
    public async Task<IActionResult> CreateBlock(Guid templateId, [FromBody] CreateScheduleBlockDto dto)
    {
        dto.TemplateId = templateId;
        dto.IsTemplate = true;
        var block = await _scheduleService.CreateBlockAsync(dto);
        return CreatedAtAction(nameof(GetBlocks), new { templateId }, block);
    }
}
