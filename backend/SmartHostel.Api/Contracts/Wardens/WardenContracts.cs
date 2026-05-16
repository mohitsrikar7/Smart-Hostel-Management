using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Wardens;

public sealed class CreateWardenRequest
{
    [Required]
    public string FullName { get; init; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required]
    public string Phone { get; init; } = string.Empty;

    [Required]
    public string AssignedBlock { get; init; } = string.Empty;

    [Required]
    public string ShiftTiming { get; init; } = "Morning";

    [Required]
    public string EmploymentStatus { get; init; } = "Active";
}
