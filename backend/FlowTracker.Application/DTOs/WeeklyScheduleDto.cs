using System.ComponentModel.DataAnnotations;

namespace FlowTracker.Application.DTOs;

public class WeeklyScheduleDto
{
    public DayOfWeek DayOfWeek { get; set; }
    public string DayName { get; set; } = string.Empty;
    public Guid? TemplateId { get; set; }
    public string? TemplateName { get; set; }
    public string? TemplateColor { get; set; }
}

public class UpdateWeeklyScheduleRequest
{
    [Required]
    public DayOfWeek DayOfWeek { get; set; }
    public Guid? TemplateId { get; set; }
}
