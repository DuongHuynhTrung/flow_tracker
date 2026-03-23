namespace FlowTracker.Domain.Entities;

public class WeeklyTemplateSchedule
{
    public Guid Id { get; set; }
    public DayOfWeek DayOfWeek { get; set; }
    public Guid? TemplateId { get; set; }
    public ScheduleTemplate? Template { get; set; }
}
