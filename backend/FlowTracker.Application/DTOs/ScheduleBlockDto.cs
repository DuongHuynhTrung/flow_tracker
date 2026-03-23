using System.ComponentModel.DataAnnotations;

namespace FlowTracker.Application.DTOs;

public class ScheduleBlockDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
    public bool IsTemplate { get; set; }
    public int SortOrder { get; set; }
    public string? Notes { get; set; }
    public Guid? TemplateId { get; set; }
}

public class CreateScheduleBlockDto
{
    [Required]
    [StringLength(200, MinimumLength = 1)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Exercise|Code|Language|Break)$",
        ErrorMessage = "Category must be one of: Exercise, Code, Language, Break")]
    public string Category { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^\d{2}:\d{2}$", ErrorMessage = "StartTime must be in HH:mm format")]
    public string StartTime { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^\d{2}:\d{2}$", ErrorMessage = "EndTime must be in HH:mm format")]
    public string EndTime { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Morning|Afternoon|Evening)$",
        ErrorMessage = "Period must be one of: Morning, Afternoon, Evening")]
    public string Period { get; set; } = string.Empty;

    public bool IsTemplate { get; set; }
    public Guid? TemplateId { get; set; }

    [StringLength(500)]
    public string? Notes { get; set; }
}

public class UpdateScheduleBlockDto
{
    [Required]
    [StringLength(200, MinimumLength = 1)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Exercise|Code|Language|Break)$",
        ErrorMessage = "Category must be one of: Exercise, Code, Language, Break")]
    public string Category { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^\d{2}:\d{2}$", ErrorMessage = "StartTime must be in HH:mm format")]
    public string StartTime { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^\d{2}:\d{2}$", ErrorMessage = "EndTime must be in HH:mm format")]
    public string EndTime { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Morning|Afternoon|Evening)$",
        ErrorMessage = "Period must be one of: Morning, Afternoon, Evening")]
    public string Period { get; set; } = string.Empty;

    public bool IsTemplate { get; set; }

    [StringLength(500)]
    public string? Notes { get; set; }
}

public class ReorderBlocksRequest
{
    [Required]
    public List<BlockOrderItem> Items { get; set; } = new();
}

public class BlockOrderItem
{
    public Guid BlockId { get; set; }
    public int SortOrder { get; set; }
}
