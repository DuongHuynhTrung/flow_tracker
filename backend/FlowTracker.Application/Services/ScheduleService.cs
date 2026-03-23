using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Application.Services;

public class ScheduleService
{
    private readonly IScheduleBlockRepository _blockRepo;
    private readonly IDailyLogRepository _logRepo;
    private readonly ILogger<ScheduleService> _logger;

    public ScheduleService(IScheduleBlockRepository blockRepo, IDailyLogRepository logRepo, ILogger<ScheduleService> logger)
    {
        _blockRepo = blockRepo;
        _logRepo = logRepo;
        _logger = logger;
    }

    public async Task<IEnumerable<ScheduleBlockDto>> GetAllBlocksAsync()
    {
        var blocks = await _blockRepo.GetAllAsync();
        return blocks.OrderBy(b => b.StartTime).Select(MapToDto);
    }

    public async Task<ScheduleBlockDto> CreateBlockAsync(CreateScheduleBlockDto dto)
    {
        var block = new ScheduleBlock
        {
            Id = Guid.NewGuid(),
            Title = dto.Title,
            Category = dto.Category,
            StartTime = TimeSpan.Parse(dto.StartTime),
            EndTime = TimeSpan.Parse(dto.EndTime),
            Period = dto.Period,
            IsTemplate = dto.IsTemplate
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

        _blockRepo.Update(block);
        await _blockRepo.SaveChangesAsync();
        return MapToDto(block);
    }

    public async Task<bool> DeleteBlockAsync(Guid id)
    {
        var block = await _blockRepo.GetByIdAsync(id);
        if (block is null) return false;

        _blockRepo.Remove(block);
        await _blockRepo.SaveChangesAsync();
        return true;
    }

    public async Task EnsureDailyLogsForDateAsync(DateOnly date)
    {
        var existingLogs = await _logRepo.GetByDateAsync(date);
        if (existingLogs.Any()) return;

        var templates = await _blockRepo.GetTemplateBlocksAsync();
        var logs = templates.Select(block => new DailyLog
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

    private static ScheduleBlockDto MapToDto(ScheduleBlock block) => new()
    {
        Id = block.Id,
        Title = block.Title,
        Category = block.Category,
        StartTime = block.StartTime.ToString(@"hh\:mm"),
        EndTime = block.EndTime.ToString(@"hh\:mm"),
        Period = block.Period,
        IsTemplate = block.IsTemplate
    };
}
