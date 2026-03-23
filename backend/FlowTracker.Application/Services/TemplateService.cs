using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Application.Services;

public class TemplateService
{
    private readonly ITemplateRepository _templateRepo;
    private readonly ILogger<TemplateService> _logger;

    public TemplateService(ITemplateRepository templateRepo, ILogger<TemplateService> logger)
    {
        _templateRepo = templateRepo;
        _logger = logger;
    }

    public async Task<List<ScheduleTemplateDto>> GetAllTemplatesAsync()
    {
        var templates = await _templateRepo.GetAllWithBlockCountAsync();
        return templates.Select(MapToDto).ToList();
    }

    public async Task<ScheduleTemplateDto?> GetTemplateByIdAsync(Guid id)
    {
        var template = await _templateRepo.GetByIdWithBlocksAsync(id);
        return template is null ? null : MapToDto(template);
    }

    public async Task<(ScheduleTemplateDto? Dto, string? Error)> CreateTemplateAsync(CreateTemplateRequest request)
    {
        if (await _templateRepo.NameExistsAsync(request.Name))
            return (null, $"A template named '{request.Name}' already exists.");

        var template = new ScheduleTemplate
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            ColorTheme = request.ColorTheme,
            IsDefault = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _templateRepo.AddAsync(template);
        await _templateRepo.SaveChangesAsync();
        _logger.LogInformation("Created template {Id}: {Name}", template.Id, template.Name);
        return (MapToDto(template), null);
    }

    public async Task<(ScheduleTemplateDto? Dto, string? Error)> UpdateTemplateAsync(Guid id, UpdateTemplateRequest request)
    {
        var template = await _templateRepo.GetByIdWithBlocksAsync(id);
        if (template is null) return (null, null);

        if (await _templateRepo.NameExistsAsync(request.Name, excludeId: id))
            return (null, $"A template named '{request.Name}' already exists.");

        if (request.IsDefault && !template.IsDefault)
            await ClearDefaultFlagAsync();

        template.Name = request.Name;
        template.Description = request.Description;
        template.ColorTheme = request.ColorTheme;
        template.IsDefault = request.IsDefault;
        template.UpdatedAt = DateTime.UtcNow;

        _templateRepo.Update(template);
        await _templateRepo.SaveChangesAsync();
        return (MapToDto(template), null);
    }

    public async Task<bool> DeleteTemplateAsync(Guid id)
    {
        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null) return false;

        _templateRepo.Remove(template);
        await _templateRepo.SaveChangesAsync();
        _logger.LogInformation("Deleted template {Id}", id);
        return true;
    }

    public async Task SetDefaultTemplateAsync(Guid id)
    {
        await ClearDefaultFlagAsync();
        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null) return;

        template.IsDefault = true;
        template.UpdatedAt = DateTime.UtcNow;
        _templateRepo.Update(template);
        await _templateRepo.SaveChangesAsync();
    }

    public async Task<ScheduleTemplateDto?> DuplicateTemplateAsync(Guid id)
    {
        var source = await _templateRepo.GetByIdWithBlocksAsync(id);
        if (source is null) return null;

        var copy = new ScheduleTemplate
        {
            Id = Guid.NewGuid(),
            Name = $"{source.Name} (Copy)",
            Description = source.Description,
            ColorTheme = source.ColorTheme,
            IsDefault = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            Blocks = source.Blocks.Select(b => new ScheduleBlock
            {
                Id = Guid.NewGuid(),
                Title = b.Title,
                Category = b.Category,
                StartTime = b.StartTime,
                EndTime = b.EndTime,
                Period = b.Period,
                IsTemplate = true,
                SortOrder = b.SortOrder,
                Notes = b.Notes
            }).ToList()
        };

        await _templateRepo.AddAsync(copy);
        await _templateRepo.SaveChangesAsync();
        _logger.LogInformation("Duplicated template {SourceId} → {NewId}", id, copy.Id);
        return MapToDto(copy);
    }

    private async Task ClearDefaultFlagAsync()
    {
        var current = await _templateRepo.GetDefaultTemplateAsync();
        if (current is null) return;
        current.IsDefault = false;
        current.UpdatedAt = DateTime.UtcNow;
        _templateRepo.Update(current);
        await _templateRepo.SaveChangesAsync();
    }

    public static ScheduleTemplateDto MapToDto(ScheduleTemplate t) => new()
    {
        Id = t.Id,
        Name = t.Name,
        Description = t.Description,
        ColorTheme = t.ColorTheme,
        IsDefault = t.IsDefault,
        BlockCount = t.Blocks.Count,
        Blocks = t.Blocks
            .OrderBy(b => b.SortOrder).ThenBy(b => b.StartTime)
            .Select(MapBlockToDto)
            .ToList()
    };

    public static ScheduleBlockDto MapBlockToDto(ScheduleBlock b) => new()
    {
        Id = b.Id,
        Title = b.Title,
        Category = b.Category,
        StartTime = b.StartTime.ToString(@"hh\:mm"),
        EndTime = b.EndTime.ToString(@"hh\:mm"),
        Period = b.Period,
        IsTemplate = b.IsTemplate,
        SortOrder = b.SortOrder,
        Notes = b.Notes,
        TemplateId = b.TemplateId
    };
}
