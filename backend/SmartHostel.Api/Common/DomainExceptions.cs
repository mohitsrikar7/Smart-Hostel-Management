namespace SmartHostel.Api.Common;

/// <summary>Custom exception for domain-level validation errors (maps to 422).</summary>
public sealed class ValidationException(string message) : Exception(message);

/// <summary>Custom exception for conflicts, e.g. duplicate enrollment (maps to 409).</summary>
public sealed class ConflictException(string message) : Exception(message);

/// <summary>Custom exception for authorization failures (maps to 403).</summary>
public sealed class ForbiddenException(string message) : Exception(message);
