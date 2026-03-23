using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Application.Services;

public class ScheduleService
{
    private readonly IScheduleBlockRepository _blockRepo;
    private readonly IDailyLogRepository _logRepo;
    private readonly WeeklyScheduleService _weeklyScheduleService;
    private readonly ILogger<ScheduleService> _logger;

    public ScheduleService(
        IScheduleBlockRepository blockRepo,
        IDailyLogRepository logRepo,
        WeeklyScheduleService weeklyScheduleService,
        ILogger<ScheduleService> logger)
    {
        _blockRepo = blockRepo;
        _logRepo = logRepo;
        _weeklyScheduleService = weeklyScheduleService;
        _logger = logger;
    }

    public async Task<IEnumerable<ScheduleBlockDto>> GetAllBlocksAsync()
    {
        var blocks = await _blockRepo.GetAllAsync();
        return blocks.OrderBy(b => b.StartTime).Select(MapToDto);
    }

    public async Task<IEnumerable<ScheduleBlockDto>> GetBlocksByTemplateAsync(Guid templateId)
    {
        var blocks = await _blockRepo.GetByTemplateAsync(templateId);
        return blocks.OrderBy(b => b.SortOrder).ThenBy(b => b.StartTime).Select(MapToDto);
    }

    public async Task<ScheduleBlockDto> CreateBlockAsync(CreateScheduleBlockDto dto)
    {
        int sortOrder = 0;
        if (dto.TemplateId.HasValue)
        {
            var existingBlocks = await _blockRepo.GetByTemplateAsync(dto.TemplateId.Value);
            sortOrder = existingBlocks.Any() ? existingBlocks.Max(b => b.SortOrder) + 1 : 0;
        }

        var block = new ScheduleBlock
        {
            Id = Guid.NewGuid(),
            Title = dto.Title,
            Category = dto.Category,
            StartTime = TimeSpan.Parse(dto.StartTime),
            EndTime = TimeSpan.Parse(dto.EndTime),
            Period = dto.Period,
            IsTemplate = dto.IsTemplate,
            TemplateId = dto.TemplateId,
            SortOrder = sortOrder,
            Notes = dto.Notes
        };

        await _blockRepo.AddAsync(block);
        await _blockRepo.SaveChangesAsync();
        _logger.LogInformation("Created schedule block {Id}: {Title}", block.Id, block.Title);
        return MapToDto(block);
    }

    public async Task<ScheduleBlockDto?> UpdateBlockAsync(Guid id, UpdateScheduleBlockDto dto)
    {
        var block = await _blockRepo.GetByIdAsync(id);
        if (block is null) return null;

        block.Title = dto.Title;
        block.Category = dto.Category;
        block.StartTime = TimeSpan.Parse(dto.StartTime);
        block.EndTime = TimeSpan.Parse(dto.EndTime);
        block.Period = dto.Period;
        block.IsTemplate = dto.IsTemplate;
        block.Notes = dto.Notes;

        _blockRepo.Update(block);
        await _blockRepo.SaveChangesAsync();
        return MapToDto(block);
    }

    public async Task<bool> DeleteBlockAsync(Guid id)
    {
        var block = await _blockRepo.GetByIdAsync(id);
        if (block is null) return false;

        // Prevent deleting the last block in a template
        if (block.TemplateId.HasValue)
        {
            var siblings = await _blockRepo.GetByTemplateAsync(block.TemplateId.Value);
            if (siblings.Count() <= 1)
                return false;
        }

        _blockRepo.Remove(block);
        await _blockRepo.SaveChangesAsync();
        return true;
    }

    public async Task ReorderBlocksAsync(ReorderBlocksRequest request)
    {
        foreach (var item in request.Items)
        {
            var block = await _blockRepo.GetByIdAsync(item.BlockId);
            if (block is null) continue;
            block.SortOrder = item.SortOrder;
            _blockRepo.Update(block);
        }
        await _blockRepo.SaveChangesAsync();
    }

    public async Task EnsureDailyLogsForDateAsync(DateOnly date)
    {
        var existingLogs = await _logRepo.GetByDateAsync(date);
        if (existingLogs.Any()) return;

        // Try to get the template for this date from the weekly schedule
        var templateDto = await _weeklyScheduleService.GetTemplateForDateAsync(date);

        IEnumerable<ScheduleBlock> blocks;
        if (templateDto is not null)
        {
            blocks = await _blockRepo.GetByTemplateAsync(templateDto.Id);
        }
        else
        {
            // Fallback to legacy IsTemplate blocks
            blocks = await _blockRepo.GetTemplateBlocksAsync();
        }

        var logs = blocks.Select(block => new DailyLog
        {
            Id = Guid.NewGuid(),
            Date = date,
            ScheduleBlockId = block.Id,
            IsCompleted = false
        }).ToList();

        foreach (var log in logs)
            await _logRepo.AddAsync(log);

        await _logRepo.SaveChangesAsync();
        _logger.LogInformation("Created {Count} daily log entries for {Date}", logs.Count, date);
    }

    public static ScheduleBlockDto MapToDto(ScheduleBlock block) => new()
    {
        Id = block.Id,
        Title = block.Title,
        Category = block.Category,
        StartTime = block.StartTime.ToString(@"hh\:mm"),
        EndTime = block.EndTime.ToString(@"hh\:mm"),
        Period = block.Period,
        IsTemplate = block.IsTemplate,
        SortOrder = block.SortOrder,
        Notes = block.Notes,
        TemplateId = block.TemplateId
    };
}
