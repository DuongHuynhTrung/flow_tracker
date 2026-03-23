using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Application.Services;

public class StreakService
{
    private readonly IStreakRepository _streakRepo;
    private readonly IBadgeRepository _badgeRepo;
    private readonly IDailyLogRepository _logRepo;
    private readonly ILogger<StreakService> _logger;

    public StreakService(IStreakRepository streakRepo, IBadgeRepository badgeRepo, IDailyLogRepository logRepo, ILogger<StreakService> logger)
    {
        _streakRepo = streakRepo;
        _badgeRepo = badgeRepo;
        _logRepo = logRepo;
        _logger = logger;
    }

    public async Task<StreakDto> GetStreakAsync()
    {
        var streak = await _streakRepo.GetCurrentStreakAsync();
        if (streak is null)
            return new StreakDto { CurrentStreak = 0, LongestStreak = 0, LastActiveDate = DateOnly.FromDateTime(DateTime.UtcNow).ToString() };

        return new StreakDto
        {
            CurrentStreak = streak.CurrentStreak,
            LongestStreak = streak.LongestStreak,
            LastActiveDate = streak.LastActiveDate.ToString()
        };
    }

    public async Task<List<Badge>> RecalculateStreakAsync(DateOnly date)
    {
        var logs = await _logRepo.GetByDateAsync(date);
        var logList = logs.ToList();

        if (!logList.Any()) return new List<Badge>();

        bool dayCompleted = logList.Count > 0 && logList.All(l => l.IsCompleted);

        var streak = await _streakRepo.GetCurrentStreakAsync();
        if (streak is null) return new List<Badge>();

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var yesterday = today.AddDays(-1);

        if (dayCompleted)
        {
            if (streak.LastActiveDate == yesterday || streak.CurrentStreak == 0)
            {
                streak.CurrentStreak++;
            }
            else if (streak.LastActiveDate != today)
            {
                streak.CurrentStreak = 1;
            }

            streak.LastActiveDate = today;

            if (streak.CurrentStreak > streak.LongestStreak)
                streak.LongestStreak = streak.CurrentStreak;
        }
        else if (streak.LastActiveDate < yesterday)
        {
            streak.CurrentStreak = 0;
        }

        _streakRepo.Update(streak);
        await _streakRepo.SaveChangesAsync();

        var newlyUnlocked = await UnlockBadgesAsync(streak.CurrentStreak);
        return newlyUnlocked;
    }

    private async Task<List<Badge>> UnlockBadgesAsync(int currentStreak)
    {
        var eligible = await _badgeRepo.GetBadgesForStreakAsync(currentStreak);
        var newlyUnlocked = new List<Badge>();

        foreach (var badge in eligible)
        {
            badge.IsUnlocked = true;
            badge.UnlockedAt = DateTime.UtcNow;
            _badgeRepo.Update(badge);
            newlyUnlocked.Add(badge);
            _logger.LogInformation("Badge unlocked: {Name}", badge.Name);
        }

        if (newlyUnlocked.Any())
            await _badgeRepo.SaveChangesAsync();

        return newlyUnlocked;
    }
}
