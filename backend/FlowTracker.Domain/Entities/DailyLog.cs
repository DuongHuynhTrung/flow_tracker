namespace FlowTracker.Domain.Entities;

public class DailyLog
{
    public Guid Id { get; set; }
    public DateOnly Date { get; set; }
    public Guid ScheduleBlockId { get; set; }
    public ScheduleBlock ScheduleBlock { get; set; } = null!;
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
}
