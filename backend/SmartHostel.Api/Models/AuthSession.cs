namespace SmartHostel.Api.Models;

public sealed record AuthSession
{
    public int UserId { get; init; }
    public string Role { get; init; } = string.Empty;
    public string DisplayName { get; init; } = string.Empty;
    public string? Email { get; init; }
    public string? EnrollmentNo { get; init; }
    public string? BlockName { get; init; }
    public int? RoomId { get; init; }
    public string? FeeStatus { get; init; }
    public string SessionToken { get; init; } = string.Empty;
}
