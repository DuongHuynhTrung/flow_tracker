namespace FlowTracker.Application.DTOs;

public class WeeklyAnalyticsDto
{
    public string Date { get; set; } = string.Empty;
    public double MorningCompletion { get; set; }
    public double AfternoonCompletion { get; set; }
    public double EveningCompletion { get; set; }
    public double TotalCompletion { get; set; }
}

public class DailySummaryDto
{
    public string Date { get; set; } = string.Empty;
    public double MorningCompletion { get; set; }
    public double AfternoonCompletion { get; set; }
    public double EveningCompletion { get; set; }
    public double TotalCompletion { get; set; }
    public int TotalBlocks { get; set; }
    public int CompletedBlocks { get; set; }
}
