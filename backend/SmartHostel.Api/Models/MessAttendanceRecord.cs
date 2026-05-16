namespace SmartHostel.Api.Models;

public sealed class MessAttendanceRecord
{
    public int AttendanceId { get; init; }
    public int StudentId { get; init; }
    public string StudentName { get; init; } = string.Empty;
    public DateTime AttendanceDate { get; init; }
    public string MealType { get; init; } = string.Empty;
    public string AttendanceStatus { get; init; } = string.Empty;
    public DateTime MarkedAt { get; init; }
}
