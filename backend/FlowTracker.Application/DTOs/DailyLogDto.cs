namespace FlowTracker.Application.DTOs;

public class DailyLogDto
{
    public Guid Id { get; set; }
    public string Date { get; set; } = string.Empty;
    public ScheduleBlockDto ScheduleBlock { get; set; } = null!;
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
}
