using MySqlConnector;
using SmartHostel.Api.Contracts.Auth;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IAuthService
{
    Task<AuthSession?> AdminLoginAsync(AdminLoginRequest request, CancellationToken cancellationToken = default);
    Task<AuthSession?> StudentLoginAsync(StudentLoginRequest request, CancellationToken cancellationToken = default);
}

public sealed class AuthService : IAuthService
{
    private readonly IMySqlConnectionFactory _connectionFactory;
    private readonly JwtTokenService _jwtTokenService;

    public AuthService(IMySqlConnectionFactory connectionFactory, JwtTokenService jwtTokenService)
    {
        _connectionFactory = connectionFactory;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthSession?> AdminLoginAsync(AdminLoginRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        const string sql = """
            SELECT admin_id, full_name, email, role
            FROM admins
            WHERE email = @email
              AND password_hash = SHA2(@password, 256)
            LIMIT 1;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@email", request.Email);
        command.Parameters.AddWithValue("@password", request.Password);

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        if (!await reader.ReadAsync(cancellationToken))
            return null;

        var session = new AuthSession
        {
            UserId      = reader.GetInt32Value("admin_id"),
            Role        = reader.GetStringValue("role"),
            DisplayName = reader.GetStringValue("full_name"),
            Email       = reader.GetStringValue("email"),
        };

        await reader.CloseAsync();

        // Update last login
        await using var updateCommand = new MySqlCommand(
            "UPDATE admins SET last_login = NOW() WHERE admin_id = @adminId;", connection);
        updateCommand.Parameters.AddWithValue("@adminId", session.UserId);
        await updateCommand.ExecuteNonQueryAsync(cancellationToken);

        // Attach JWT token (replaces random hex token)
        return session with { SessionToken = _jwtTokenService.GenerateToken(session) };
    }

    public async Task<AuthSession?> StudentLoginAsync(StudentLoginRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        const string sql = """
            SELECT student_id, full_name, email, enrollment_no, block_name, room_id, fee_status
            FROM students
            WHERE enrollment_no = @enrollmentNo
              AND password_hash = SHA2(@password, 256)
            LIMIT 1;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@enrollmentNo", request.EnrollmentNo);
        command.Parameters.AddWithValue("@password", request.Password);

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        if (!await reader.ReadAsync(cancellationToken))
            return null;

        var session = new AuthSession
        {
            UserId      = reader.GetInt32Value("student_id"),
            Role        = "Student",
            DisplayName = reader.GetStringValue("full_name"),
            Email       = reader.GetStringValue("email"),
            EnrollmentNo = reader.GetStringValue("enrollment_no"),
            BlockName   = reader.GetStringValue("block_name"),
            RoomId      = reader.GetNullableInt32Value("room_id"),
            FeeStatus   = reader.GetStringValue("fee_status"),
        };

        // Attach JWT token
        return session with { SessionToken = _jwtTokenService.GenerateToken(session) };
    }
}
