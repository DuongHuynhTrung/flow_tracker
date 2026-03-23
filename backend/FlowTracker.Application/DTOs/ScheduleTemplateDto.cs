using System.ComponentModel.DataAnnotations;

namespace FlowTracker.Application.DTOs;

public class ScheduleTemplateDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ColorTheme { get; set; } = string.Empty;
    public bool IsDefault { get; set; }
    public int BlockCount { get; set; }
    public List<ScheduleBlockDto> Blocks { get; set; } = new();
}

public class CreateTemplateRequest
{
    [Required]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 50 characters")]
    public string Name { get; set; } = string.Empty;

    [StringLength(200)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^#[0-9a-fA-F]{6}$", ErrorMessage = "ColorTheme must be a valid hex color")]
    public string ColorTheme { get; set; } = "#3b82f6";
}

public class UpdateTemplateRequest
{
    [Required]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 50 characters")]
    public string Name { get; set; } = string.Empty;

    [StringLength(200)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^#[0-9a-fA-F]{6}$", ErrorMessage = "ColorTheme must be a valid hex color")]
    public string ColorTheme { get; set; } = "#3b82f6";

    public bool IsDefault { get; set; }
}
