namespace FlowTracker.Domain.Entities;

public class DayTemplateAssignment
{
    public Guid Id { get; set; }
    public DateOnly Date { get; set; }
    public Guid TemplateId { get; set; }
    public ScheduleTemplate Template { get; set; } = null!;
    public bool IsManualOverride { get; set; }
}
