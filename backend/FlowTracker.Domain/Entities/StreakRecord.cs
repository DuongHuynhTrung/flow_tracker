namespace FlowTracker.Domain.Entities;

public class StreakRecord
{
    public Guid Id { get; set; }
    public int CurrentStreak { get; set; }
    public int LongestStreak { get; set; }
    public DateOnly LastActiveDate { get; set; }
}
