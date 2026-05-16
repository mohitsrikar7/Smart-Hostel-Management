using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Mess;

public sealed class MarkMessAttendanceRequest
{
    [Required]
    public int StudentId { get; init; }

    [Required]
    public DateTime AttendanceDate { get; init; }

    [Required]
    public string MealType { get; init; } = string.Empty;

    [Required]
    public string AttendanceStatus { get; init; } = "Present";
}
