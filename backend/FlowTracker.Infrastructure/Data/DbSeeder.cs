using FlowTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context, ILogger logger)
    {
        await context.Database.MigrateAsync();

        // Seed schedule templates (new dynamic system)
        if (!await context.ScheduleTemplates.AnyAsync())
        {
            logger.LogInformation("Seeding default schedule templates...");

            var weekdayTemplateId = Guid.NewGuid();
            var weekendTemplateId = Guid.NewGuid();

            var weekdayTemplate = new ScheduleTemplate
            {
                Id = weekdayTemplateId,
                Name = "Weekday Hustle",
                Description = "High intensity 9.5h study day",
                ColorTheme = "#3b82f6",
                IsDefault = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var weekendTemplate = new ScheduleTemplate
            {
                Id = weekendTemplateId,
                Name = "Weekend Recovery",
                Description = "Balanced recovery with focused deep work",
                ColorTheme = "#10b981",
                IsDefault = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            context.ScheduleTemplates.AddRange(weekdayTemplate, weekendTemplate);
            await context.SaveChangesAsync();

            // Weekday Hustle blocks (10 blocks)
            var weekdayBlocks = new List<ScheduleBlock>
            {
                new() { Id = Guid.NewGuid(), Title = "Wake Up & Morning Routine", Category = "Break",    StartTime = new TimeSpan(5, 30, 0),  EndTime = new TimeSpan(6, 0, 0),   Period = "Morning",   IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 0 },
                new() { Id = Guid.NewGuid(), Title = "Physical Training",          Category = "Exercise", StartTime = new TimeSpan(6, 0, 0),   EndTime = new TimeSpan(7, 0, 0),   Period = "Morning",   IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 1 },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 1", Category = "Code",     StartTime = new TimeSpan(7, 30, 0),  EndTime = new TimeSpan(9, 30, 0),  Period = "Morning",   IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 2 },
                new() { Id = Guid.NewGuid(), Title = "English Study - Reading",    Category = "Language", StartTime = new TimeSpan(9, 30, 0),  EndTime = new TimeSpan(10, 30, 0), Period = "Morning",   IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 3 },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 2", Category = "Code",     StartTime = new TimeSpan(10, 30, 0), EndTime = new TimeSpan(12, 0, 0),  Period = "Morning",   IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 4 },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 3", Category = "Code",     StartTime = new TimeSpan(13, 30, 0), EndTime = new TimeSpan(15, 30, 0), Period = "Afternoon", IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 5 },
                new() { Id = Guid.NewGuid(), Title = "English Study - Listening & Speaking", Category = "Language", StartTime = new TimeSpan(15, 30, 0), EndTime = new TimeSpan(16, 30, 0), Period = "Afternoon", IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 6 },
                new() { Id = Guid.NewGuid(), Title = "Problem Solving Practice",   Category = "Code",     StartTime = new TimeSpan(16, 30, 0), EndTime = new TimeSpan(18, 0, 0),  Period = "Afternoon", IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 7 },
                new() { Id = Guid.NewGuid(), Title = "English Study - Writing & Vocab", Category = "Language", StartTime = new TimeSpan(19, 0, 0), EndTime = new TimeSpan(20, 30, 0), Period = "Evening", IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 8 },
                new() { Id = Guid.NewGuid(), Title = "Review & Planning Tomorrow", Category = "Break",    StartTime = new TimeSpan(20, 30, 0), EndTime = new TimeSpan(21, 0, 0),  Period = "Evening",   IsTemplate = true, TemplateId = weekdayTemplateId, SortOrder = 9 },
            };

            // Weekend Recovery blocks (6 blocks)
            var weekendBlocks = new List<ScheduleBlock>
            {
                new() { Id = Guid.NewGuid(), Title = "Wake Up & Light Stretch",     Category = "Exercise", StartTime = new TimeSpan(7, 0, 0),   EndTime = new TimeSpan(7, 30, 0),  Period = "Morning",   IsTemplate = true, TemplateId = weekendTemplateId, SortOrder = 0 },
                new() { Id = Guid.NewGuid(), Title = "Long Run or Gym",             Category = "Exercise", StartTime = new TimeSpan(7, 30, 0),  EndTime = new TimeSpan(9, 0, 0),   Period = "Morning",   IsTemplate = true, TemplateId = weekendTemplateId, SortOrder = 1 },
                new() { Id = Guid.NewGuid(), Title = "English Deep Dive",           Category = "Language", StartTime = new TimeSpan(10, 0, 0),  EndTime = new TimeSpan(12, 0, 0),  Period = "Morning",   IsTemplate = true, TemplateId = weekendTemplateId, SortOrder = 2 },
                new() { Id = Guid.NewGuid(), Title = "Project Review & Planning",   Category = "Code",     StartTime = new TimeSpan(14, 0, 0),  EndTime = new TimeSpan(16, 0, 0),  Period = "Afternoon", IsTemplate = true, TemplateId = weekendTemplateId, SortOrder = 3 },
                new() { Id = Guid.NewGuid(), Title = "Personal Reading",            Category = "Break",    StartTime = new TimeSpan(16, 0, 0),  EndTime = new TimeSpan(17, 30, 0), Period = "Afternoon", IsTemplate = true, TemplateId = weekendTemplateId, SortOrder = 4 },
                new() { Id = Guid.NewGuid(), Title = "English Practice",            Category = "Language", StartTime = new TimeSpan(19, 0, 0),  EndTime = new TimeSpan(20, 30, 0), Period = "Evening",   IsTemplate = true, TemplateId = weekendTemplateId, SortOrder = 5 },
            };

            context.ScheduleBlocks.AddRange(weekdayBlocks);
            context.ScheduleBlocks.AddRange(weekendBlocks);
            await context.SaveChangesAsync();

            logger.LogInformation("Seeded {WD} weekday + {WE} weekend schedule blocks.", weekdayBlocks.Count, weekendBlocks.Count);
        }
        else if (!await context.ScheduleBlocks.AnyAsync())
        {
            // Legacy path: only seed blocks if templates exist but no blocks
            logger.LogInformation("Seeding legacy schedule blocks (no templates present)...");
            var blocks = new List<ScheduleBlock>
            {
                new() { Id = Guid.NewGuid(), Title = "Wake Up & Morning Routine",   Category = "Break",    StartTime = new TimeSpan(5, 30, 0),  EndTime = new TimeSpan(6, 0, 0),   Period = "Morning",   IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Physical Training",           Category = "Exercise", StartTime = new TimeSpan(6, 0, 0),   EndTime = new TimeSpan(7, 0, 0),   Period = "Morning",   IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 1",  Category = "Code",     StartTime = new TimeSpan(7, 30, 0),  EndTime = new TimeSpan(9, 30, 0),  Period = "Morning",   IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "English Study - Reading",     Category = "Language", StartTime = new TimeSpan(9, 30, 0),  EndTime = new TimeSpan(10, 30, 0), Period = "Morning",   IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 2",  Category = "Code",     StartTime = new TimeSpan(10, 30, 0), EndTime = new TimeSpan(12, 0, 0),  Period = "Morning",   IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Deep Work - Coding Block 3",  Category = "Code",     StartTime = new TimeSpan(13, 30, 0), EndTime = new TimeSpan(15, 30, 0), Period = "Afternoon", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "English Study - Listening",   Category = "Language", StartTime = new TimeSpan(15, 30, 0), EndTime = new TimeSpan(16, 30, 0), Period = "Afternoon", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Problem Solving Practice",    Category = "Code",     StartTime = new TimeSpan(16, 30, 0), EndTime = new TimeSpan(18, 0, 0),  Period = "Afternoon", IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "English Study - Writing",     Category = "Language", StartTime = new TimeSpan(19, 0, 0),  EndTime = new TimeSpan(20, 30, 0), Period = "Evening",   IsTemplate = true },
                new() { Id = Guid.NewGuid(), Title = "Review & Planning Tomorrow",  Category = "Break",    StartTime = new TimeSpan(20, 30, 0), EndTime = new TimeSpan(21, 0, 0),  Period = "Evening",   IsTemplate = true },
            };
            context.ScheduleBlocks.AddRange(blocks);
            await context.SaveChangesAsync();
        }

        // Seed weekly template schedule (Mon–Fri → Weekday Hustle, Sat–Sun → Weekend Recovery)
        if (!await context.WeeklyTemplateSchedules.AnyAsync())
        {
            var weekdayTemplate = await context.ScheduleTemplates.FirstOrDefaultAsync(t => t.Name == "Weekday Hustle");
            var weekendTemplate = await context.ScheduleTemplates.FirstOrDefaultAsync(t => t.Name == "Weekend Recovery");

            if (weekdayTemplate is not null && weekendTemplate is not null)
            {
                logger.LogInformation("Seeding weekly template schedule...");
                var weeklySchedules = new List<WeeklyTemplateSchedule>
                {
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Monday,    TemplateId = weekdayTemplate.Id },
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Tuesday,   TemplateId = weekdayTemplate.Id },
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Wednesday, TemplateId = weekdayTemplate.Id },
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Thursday,  TemplateId = weekdayTemplate.Id },
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Friday,    TemplateId = weekdayTemplate.Id },
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Saturday,  TemplateId = weekendTemplate.Id },
                    new() { Id = Guid.NewGuid(), DayOfWeek = DayOfWeek.Sunday,    TemplateId = weekendTemplate.Id },
                };
                context.WeeklyTemplateSchedules.AddRange(weeklySchedules);
                await context.SaveChangesAsync();
            }
        }

        if (!await context.Badges.AnyAsync())
        {
            logger.LogInformation("Seeding badges...");

            var badges = new List<Badge>
            {
                new() { Id = Guid.NewGuid(), Name = "7-Day Warrior",  Description = "Complete your schedule for 7 consecutive days",  IconEmoji = "🔥", RequiredStreak = 7,  IsUnlocked = false },
                new() { Id = Guid.NewGuid(), Name = "14-Day Champion", Description = "Complete your schedule for 14 consecutive days", IconEmoji = "⚡", RequiredStreak = 14, IsUnlocked = false },
                new() { Id = Guid.NewGuid(), Name = "30-Day Legend",   Description = "Complete your schedule for 30 consecutive days", IconEmoji = "👑", RequiredStreak = 30, IsUnlocked = false },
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
