namespace FlowTracker.Domain.Entities;

public class ScheduleTemplate
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ColorTheme { get; set; } = "#3b82f6";
    public bool IsDefault { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public ICollection<ScheduleBlock> Blocks { get; set; } = new List<ScheduleBlock>();
}
