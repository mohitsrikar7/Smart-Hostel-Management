using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Students;

public sealed class CreateStudentRequest
{
    [Required]
    public string EnrollmentNo { get; init; } = string.Empty;

    [Required]
    public string FullName { get; init; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required]
    public string Phone { get; init; } = string.Empty;

    [Required]
    public string Course { get; init; } = string.Empty;

    [Required]
    public string GuardianName { get; init; } = string.Empty;

    [Required]
    public string GuardianPhone { get; init; } = string.Empty;

    [Required]
    public string Gender { get; init; } = "Other";

    [Required]
    public DateTime CheckInDate { get; init; }

    [Required]
    public string BlockName { get; init; } = string.Empty;

    public int? RoomId { get; init; }

    [Required]
    public string FeeStatus { get; init; } = "Pending";

    [Required]
    public string AccountStatus { get; init; } = "pending";

    [Required]
    public string Password { get; init; } = string.Empty;
}

public sealed class UpdateStudentStatusRequest
{
    [Required]
    public string AccountStatus { get; init; } = string.Empty;
}

public sealed class UpdateFeeStatusRequest
{
    [Required]
    public string FeeStatus { get; init; } = string.Empty;
}
