using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Auth;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("admin/login")]
    public async Task<ActionResult<AuthResponse>> AdminLogin([FromBody] AdminLoginRequest request, CancellationToken cancellationToken)
    {
        var session = await _authService.AdminLoginAsync(request, cancellationToken);
        if (session is null)
        {
            return Unauthorized(new { message = "Invalid admin credentials." });
        }

        return Ok(ToResponse(session));
    }

    [HttpPost("student/login")]
    public async Task<ActionResult<AuthResponse>> StudentLogin([FromBody] StudentLoginRequest request, CancellationToken cancellationToken)
    {
        var session = await _authService.StudentLoginAsync(request, cancellationToken);
        if (session is null)
        {
            return Unauthorized(new { message = "Invalid student credentials." });
        }

        return Ok(ToResponse(session));
    }

    private static AuthResponse ToResponse(Models.AuthSession session)
    {
        return new AuthResponse(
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
}
