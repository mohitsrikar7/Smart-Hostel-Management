using System.Text.Json;
using SmartHostel.Api.Common;

namespace SmartHostel.Api.Infrastructure;

/// <summary>
/// RFC 7807-compliant global exception middleware.
/// Maps domain exceptions to appropriate HTTP status codes.
/// </summary>
public sealed class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            await HandleExceptionAsync(context, exception);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, title) = exception switch
        {
            ValidationException   => (StatusCodes.Status422UnprocessableEntity, "Validation Error"),
            ConflictException     => (StatusCodes.Status409Conflict,            "Conflict"),
            KeyNotFoundException  => (StatusCodes.Status404NotFound,            "Not Found"),
            InvalidOperationException => (StatusCodes.Status400BadRequest,      "Bad Request"),
            ForbiddenException    => (StatusCodes.Status403Forbidden,           "Forbidden"),
            _                    => (StatusCodes.Status500InternalServerError,  "Internal Server Error")
        };

        if (statusCode == StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception,
                "Unhandled exception [{Type}] on {Method} {Path}",
                exception.GetType().Name,
                context.Request.Method,
                context.Request.Path);
        }
        else
        {
            _logger.LogWarning(
                "Domain exception [{Type}] {Message} on {Method} {Path}",
                exception.GetType().Name,
                exception.Message,
                context.Request.Method,
                context.Request.Path);
        }

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/problem+json";

        var problemDetails = new
        {
            type    = $"https://httpstatuses.com/{statusCode}",
            title,
            status  = statusCode,
            detail  = exception.Message,
            traceId = context.TraceIdentifier,
            instance = context.Request.Path.Value
        };

        var json = JsonSerializer.Serialize(problemDetails, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }
}
