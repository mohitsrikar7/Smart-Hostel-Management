using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Auth;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>Authenticate an admin user and receive a JWT token.</summary>
    [HttpPost("admin/login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponse>> AdminLogin(
        [FromBody] AdminLoginRequest request, CancellationToken cancellationToken)
    {
        var session = await _authService.AdminLoginAsync(request, cancellationToken);
        if (session is null)
            return Unauthorized(new { message = "Invalid admin credentials." });

        return Ok(ToResponse(session));
    }

    /// <summary>Authenticate a student and receive a JWT token.</summary>
    [HttpPost("student/login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponse>> StudentLogin(
        [FromBody] StudentLoginRequest request, CancellationToken cancellationToken)
    {
        var session = await _authService.StudentLoginAsync(request, cancellationToken);
        if (session is null)
            return Unauthorized(new { message = "Invalid student credentials." });

        return Ok(ToResponse(session));
    }

    private static AuthResponse ToResponse(Models.AuthSession session) => new(
        session.UserId,
        session.Role,
        session.DisplayName,
        session.Email,
        session.EnrollmentNo,
        session.BlockName,
        session.RoomId,
        session.FeeStatus,
        session.SessionToken);
}
