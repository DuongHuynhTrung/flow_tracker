namespace FlowTracker.Application.DTOs;

public class StreakDto
{
    public int CurrentStreak { get; set; }
    public int LongestStreak { get; set; }
    public string LastActiveDate { get; set; } = string.Empty;
}
