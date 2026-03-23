using FlowTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context, ILogger logger)
    {
        await context.Database.MigrateAsync();

        if (!await context.ScheduleBlocks.AnyAsync())
        {
            logger.LogInformation("Seeding default schedule blocks...");

            var blocks = new List<ScheduleBlock>
            {
                new() { Id = Guid.NewGuid(), Title = "Wake Up & Morning Routine", Category = "Break", StartTime = new TimeSpan(5, 30, 0), EndTime = new TimeSpan(6, 0, 0), Period = "Morning", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Physical Training", Category = "Exercise", StartTime = new TimeSpan(6, 0, 0), EndTime = new TimeSpan(7, 0, 0), Period = "Morning", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 1", Category = "Code", StartTime = new TimeSpan(7, 30, 0), EndTime = new TimeSpan(9, 30, 0), Period = "Morning", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "English Study - Reading", Category = "Language", StartTime = new TimeSpan(9, 30, 0), EndTime = new TimeSpan(10, 30, 0), Period = "Morning", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 2", Category = "Code", StartTime = new TimeSpan(10, 30, 0), EndTime = new TimeSpan(12, 0, 0), Period = "Morning", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 3", Category = "Code", StartTime = new TimeSpan(13, 30, 0), EndTime = new TimeSpan(15, 30, 0), Period = "Afternoon", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "English Study - Listening & Speaking", Category = "Language", StartTime = new TimeSpan(15, 30, 0), EndTime = new TimeSpan(16, 30, 0), Period = "Afternoon", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Problem Solving Practice", Category = "Code", StartTime = new TimeSpan(16, 30, 0), EndTime = new TimeSpan(18, 0, 0), Period = "Afternoon", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "English Study - Writing & Vocab", Category = "Language", StartTime = new TimeSpan(19, 0, 0), EndTime = new TimeSpan(20, 30, 0), Period = "Evening", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Review & Planning Tomorrow", Category = "Break", StartTime = new TimeSpan(20, 30, 0), EndTime = new TimeSpan(21, 0, 0), Period = "Evening", IsTemplate = true },
            };

            context.ScheduleBlocks.AddRange(blocks);
            await context.SaveChangesAsync();
        }

        if (!await context.Badges.AnyAsync())
        {
            logger.LogInformation("Seeding badges...");

            var badges = new List<Badge>
            {
                new() { Id = Guid.NewGuid(), Name = "7-Day Warrior", Description = "Complete your schedule for 7 consecutive days", IconEmoji = "🔥", RequiredStreak = 7, IsUnlocked = false },
                new() { Id = Guid.NewGuid(), Name = "14-Day Champion", Description = "Complete your schedule for 14 consecutive days", IconEmoji = "⚡", RequiredStreak = 14, IsUnlocked = false },
                new() { Id = Guid.NewGuid(), Name = "30-Day Legend", Description = "Complete your schedule for 30 consecutive days", IconEmoji = "👑", RequiredStreak = 30, IsUnlocked = false },
            };

            context.Badges.AddRange(badges);
            await context.SaveChangesAsync();
        }

        if (!await context.StreakRecords.AnyAsync())
        {
            logger.LogInformation("Seeding initial streak record...");
            context.StreakRecords.Add(new StreakRecord
            {
                Id = Guid.NewGuid(),
                CurrentStreak = 0,
                LongestStreak = 0,
                LastActiveDate = DateOnly.FromDateTime(DateTime.UtcNow)
            });
            await context.SaveChangesAsync();
        }
    }
}
