using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;

namespace FlowTracker.Application.Services;

public class AnalyticsService
{
    private readonly IDailyLogRepository _logRepo;

    public AnalyticsService(IDailyLogRepository logRepo)
    {
        _logRepo = logRepo;
    }

    public async Task<IEnumerable<WeeklyAnalyticsDto>> GetWeeklyAnalyticsAsync()
    {
        var endDate = DateOnly.FromDateTime(DateTime.UtcNow);
        var startDate = endDate.AddDays(-6);

        var logs = await _logRepo.GetByDateRangeAsync(startDate, endDate);
        var result = new List<WeeklyAnalyticsDto>();

        for (var date = startDate; date <= endDate; date = date.AddDays(1))
        {
            var dayLogs = logs.Where(l => l.Date == date).ToList();
            result.Add(new WeeklyAnalyticsDto
            {
                Date = date.ToString("yyyy-MM-dd"),
                MorningCompletion = CalcCompletion(dayLogs, "Morning"),
                AfternoonCompletion = CalcCompletion(dayLogs, "Afternoon"),
                EveningCompletion = CalcCompletion(dayLogs, "Evening"),
                TotalCompletion = dayLogs.Any() ? Math.Round((double)dayLogs.Count(l => l.IsCompleted) / dayLogs.Count * 100, 1) : 0
            });
        }

        return result;
    }

    public async Task<DailySummaryDto> GetDailySummaryAsync(DateOnly date)
    {
        var logs = (await _logRepo.GetByDateAsync(date)).ToList();

        return new DailySummaryDto
        {
            Date = date.ToString("yyyy-MM-dd"),
            MorningCompletion = CalcCompletion(logs, "Morning"),
            AfternoonCompletion = CalcCompletion(logs, "Afternoon"),
            EveningCompletion = CalcCompletion(logs, "Evening"),
            TotalCompletion = logs.Any() ? Math.Round((double)logs.Count(l => l.IsCompleted) / logs.Count * 100, 1) : 0,
            TotalBlocks = logs.Count,
            CompletedBlocks = logs.Count(l => l.IsCompleted)
        };
    }

    private static double CalcCompletion(List<FlowTracker.Domain.Entities.DailyLog> logs, string period)
    {
        var periodLogs = logs.Where(l => l.ScheduleBlock.Period == period).ToList();
        if (!periodLogs.Any()) return 0;
        return Math.Round((double)periodLogs.Count(l => l.IsCompleted) / periodLogs.Count * 100, 1);
    }
}
