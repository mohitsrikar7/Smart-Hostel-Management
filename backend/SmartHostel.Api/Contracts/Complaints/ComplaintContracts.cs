using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Complaints;

public sealed class CreateComplaintRequest
{
    [Required]
    public int StudentId { get; init; }

    [Required]
    public string Title { get; init; } = string.Empty;

    [Required]
    public string Category { get; init; } = string.Empty;

    [Required]
    public string Description { get; init; } = string.Empty;

    [Required]
    public string Priority { get; init; } = "Medium";
}

public sealed class UpdateComplaintStatusRequest
{
    [Required]
    public string Status { get; init; } = string.Empty;

    public string? ResolutionNotes { get; init; }

    public int? AdminId { get; init; }
}
