namespace SmartHostel.Api.Models;

public sealed class Complaint
{
    public int ComplaintId { get; init; }
    public string ComplaintCode { get; init; } = string.Empty;
    public int StudentId { get; init; }
    public string StudentName { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Category { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string Priority { get; init; } = string.Empty;
    public string Status { get; init; } = string.Empty;
    public string? ResolutionNotes { get; init; }
    public int? ResolvedByAdminId { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? ResolvedAt { get; init; }
}
