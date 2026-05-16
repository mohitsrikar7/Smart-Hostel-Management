namespace SmartHostel.Api.Models;

public sealed class Student
{
    public int StudentId { get; init; }
    public string EnrollmentNo { get; init; } = string.Empty;
    public string FullName { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string Phone { get; init; } = string.Empty;
    public string Course { get; init; } = string.Empty;
    public string GuardianName { get; init; } = string.Empty;
    public string GuardianPhone { get; init; } = string.Empty;
    public string Gender { get; init; } = string.Empty;
    public DateTime CheckInDate { get; init; }
    public string BlockName { get; init; } = string.Empty;
    public int? RoomId { get; init; }
    public string FeeStatus { get; init; } = string.Empty;
    public string AccountStatus { get; init; } = string.Empty;
}
