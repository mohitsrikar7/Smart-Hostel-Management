using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Auth;

public sealed class AdminLoginRequest
{
    [Required]
    public string Email { get; init; } = string.Empty;   // accepts username or email

    [Required]
    public string Password { get; init; } = string.Empty;
}

public sealed class StudentLoginRequest
{
    [Required]
    public string EnrollmentNo { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;
}

public sealed record AuthResponse(
    int UserId,
    string Role,
    string DisplayName,
    string? Email,
    string? EnrollmentNo,
    string? BlockName,
    int? RoomId,
    string? FeeStatus,
    string SessionToken
);
