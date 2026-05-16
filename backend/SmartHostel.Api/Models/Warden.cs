namespace SmartHostel.Api.Models;

public sealed class Warden
{
    public int WardenId { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string Phone { get; init; } = string.Empty;
    public string AssignedBlock { get; init; } = string.Empty;
    public string ShiftTiming { get; init; } = string.Empty;
    public string EmploymentStatus { get; init; } = string.Empty;
}
