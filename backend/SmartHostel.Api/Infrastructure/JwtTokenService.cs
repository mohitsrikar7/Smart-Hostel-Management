using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using SmartHostel.Api.Common;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Infrastructure;

/// <summary>Generates signed JWT tokens for authenticated users.</summary>
public sealed class JwtTokenService
{
    private readonly JwtOptions _options;

    public JwtTokenService(IOptions<JwtOptions> options)
    {
        _options = options.Value;
    }

    public string GenerateToken(AuthSession session)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SecretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, session.UserId.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(ClaimTypes.Role, session.Role.Replace(" ", "")), // 'Super Admin' → 'SuperAdmin'
            new(ClaimTypes.Name, session.DisplayName),
        };

        if (session.Email is not null)
            claims.Add(new Claim(JwtRegisteredClaimNames.Email, session.Email));

        if (session.EnrollmentNo is not null)
            claims.Add(new Claim("enrollment_no", session.EnrollmentNo));

        if (session.BlockName is not null)
            claims.Add(new Claim("block_name", session.BlockName));

        if (session.RoomId.HasValue)
            claims.Add(new Claim("room_id", session.RoomId.Value.ToString()));

        if (session.FeeStatus is not null)
            claims.Add(new Claim("fee_status", session.FeeStatus));

        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_options.ExpiresInMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
