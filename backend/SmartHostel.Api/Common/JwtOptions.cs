namespace SmartHostel.Api.Common;

/// <summary>Holds JWT configuration values from appsettings.json [Jwt] section.</summary>
public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string SecretKey { get; init; } = string.Empty;
    public string Issuer { get; init; } = "SmartHostel.Api";
    public string Audience { get; init; } = "SmartHostel.Clients";
    public int ExpiresInMinutes { get; init; } = 480; // 8 hours
}
