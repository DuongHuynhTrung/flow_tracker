using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace FlowTracker.Application.Services;

public class WeeklyScheduleService
{
    private readonly IWeeklyScheduleRepository _weeklyRepo;
    private readonly IDayTemplateAssignmentRepository _assignmentRepo;
    private readonly ITemplateRepository _templateRepo;
    private readonly ILogger<WeeklyScheduleService> _logger;

    private static readonly string[] DayNames =
        ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    public WeeklyScheduleService(
        IWeeklyScheduleRepository weeklyRepo,
        IDayTemplateAssignmentRepository assignmentRepo,
        ITemplateRepository templateRepo,
        ILogger<WeeklyScheduleService> logger)
    {
        _weeklyRepo = weeklyRepo;
        _assignmentRepo = assignmentRepo;
        _templateRepo = templateRepo;
        _logger = logger;
    }

    public async Task<List<WeeklyScheduleDto>> GetWeeklyScheduleAsync()
    {
        var schedules = await _weeklyRepo.GetAllWithTemplatesAsync();
        return schedules
            .OrderBy(s => ((int)s.DayOfWeek + 6) % 7) // Monday first
            .Select(s => new WeeklyScheduleDto
            {
                DayOfWeek = s.DayOfWeek,
                DayName = DayNames[(int)s.DayOfWeek],
                TemplateId = s.TemplateId,
                TemplateName = s.Template?.Name,
                TemplateColor = s.Template?.ColorTheme
            })
            .ToList();
    }

    public async Task UpdateDayAssignmentAsync(UpdateWeeklyScheduleRequest request)
    {
        var existing = await _weeklyRepo.GetByDayOfWeekAsync(request.DayOfWeek);

        if (existing is null)
        {
            var newEntry = new WeeklyTemplateSchedule
            {
                Id = Guid.NewGuid(),
                DayOfWeek = request.DayOfWeek,
                TemplateId = request.TemplateId
            };
            await _weeklyRepo.AddAsync(newEntry);
        }
        else
        {
            existing.TemplateId = request.TemplateId;
            _weeklyRepo.Update(existing);
        }

        await _weeklyRepo.SaveChangesAsync();
        _logger.LogInformation("Updated weekly schedule for {Day}", request.DayOfWeek);
    }

    public async Task<ScheduleTemplateDto?> GetTemplateForDateAsync(DateOnly date)
    {
        // 1. Check for a manual override for this specific date
        var assignment = await _assignmentRepo.GetByDateAsync(date);
        if (assignment is not null)
        {
            var template = await _templateRepo.GetByIdWithBlocksAsync(assignment.TemplateId);
            return template is null ? null : TemplateService.MapToDto(template);
        }

        // 2. Fall back to weekly schedule default
        var dayOfWeek = date.DayOfWeek;
        var weekly = await _weeklyRepo.GetByDayOfWeekAsync(dayOfWeek);
        if (weekly?.TemplateId is null) return null;

        var weeklyTemplate = await _templateRepo.GetByIdWithBlocksAsync(weekly.TemplateId.Value);
        return weeklyTemplate is null ? null : TemplateService.MapToDto(weeklyTemplate);
    }

    public async Task OverrideTodayTemplateAsync(Guid? templateId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _assignmentRepo.GetByDateAsync(today);

        if (templateId is null)
        {
            // Remove override if it exists
            if (existing is not null)
            {
                _assignmentRepo.Remove(existing);
                await _assignmentRepo.SaveChangesAsync();
            }
            return;
        }

        if (existing is null)
        {
            await _assignmentRepo.AddAsync(new DayTemplateAssignment
            {
                Id = Guid.NewGuid(),
                Date = today,
                TemplateId = templateId.Value,
                IsManualOverride = true
            });
        }
        else
        {
            existing.TemplateId = templateId.Value;
            existing.IsManualOverride = true;
            _assignmentRepo.Update(existing);
        }

        await _assignmentRepo.SaveChangesAsync();
    }
}
