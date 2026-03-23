using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Application.Services;

public class DailyLogService
{
    private readonly IDailyLogRepository _logRepo;
    private readonly StreakService _streakService;
    private readonly ILogger<DailyLogService> _logger;

    public DailyLogService(IDailyLogRepository logRepo, StreakService streakService, ILogger<DailyLogService> logger)
    {
        _logRepo = logRepo;
        _streakService = streakService;
        _logger = logger;
    }

    public async Task<IEnumerable<DailyLogDto>> GetByDateAsync(DateOnly date)
    {
        var logs = await _logRepo.GetByDateAsync(date);
        return logs.Select(MapToDto);
    }

    public async Task<(DailyLogDto? Log, List<Badge> NewBadges)> CompleteBlockAsync(Guid id)
    {
        var log = await _logRepo.GetByIdWithBlockAsync(id);
        if (log is null) return (null, new List<Badge>());

        log.IsCompleted = true;
        log.CompletedAt = DateTime.UtcNow;
        _logRepo.Update(log);
        await _logRepo.SaveChangesAsync();

        var newBadges = await _streakService.RecalculateStreakAsync(log.Date);
        _logger.LogInformation("Completed block {Id} on {Date}", id, log.Date);

        return (MapToDto(log), newBadges);
    }

    public async Task<DailyLogDto?> UncompleteBlockAsync(Guid id)
    {
        var log = await _logRepo.GetByIdWithBlockAsync(id);
        if (log is null) return null;

        log.IsCompleted = false;
        log.CompletedAt = null;
        _logRepo.Update(log);
        await _logRepo.SaveChangesAsync();

        await _streakService.RecalculateStreakAsync(log.Date);

        return MapToDto(log);
    }

    private static DailyLogDto MapToDto(DailyLog log) => new()
    {
        Id = log.Id,
        Date = log.Date.ToString(),
        ScheduleBlock = new ScheduleBlockDto
        {
            Id = log.ScheduleBlock.Id,
            Title = log.ScheduleBlock.Title,
            Category = log.ScheduleBlock.Category,
            StartTime = log.ScheduleBlock.StartTime.ToString(@"hh\:mm"),
            EndTime = log.ScheduleBlock.EndTime.ToString(@"hh\:mm"),
            Period = log.ScheduleBlock.Period,
            IsTemplate = log.ScheduleBlock.IsTemplate
        },
        IsCompleted = log.IsCompleted,
        CompletedAt = log.CompletedAt
    };
}
