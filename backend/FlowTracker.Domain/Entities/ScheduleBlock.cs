namespace FlowTracker.Domain.Entities;

public class ScheduleBlock
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public string Period { get; set; } = string.Empty;
    public bool IsTemplate { get; set; }

    public ICollection<DailyLog> DailyLogs { get; set; } = new List<DailyLog>();
}
