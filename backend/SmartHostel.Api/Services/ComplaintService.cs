using MySqlConnector;
using SmartHostel.Api.Contracts.Complaints;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IComplaintService
{
    Task<IReadOnlyList<Complaint>> GetAllAsync(string? status = null, CancellationToken cancellationToken = default);
    Task<Complaint> CreateAsync(CreateComplaintRequest request, CancellationToken cancellationToken = default);
    Task<bool> UpdateStatusAsync(int complaintId, UpdateComplaintStatusRequest request, CancellationToken cancellationToken = default);
}

public sealed class ComplaintService : IComplaintService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public ComplaintService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<IReadOnlyList<Complaint>> GetAllAsync(string? status = null, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        var sql = """
            SELECT c.complaint_id, c.complaint_code, c.student_id, s.full_name AS student_name, c.title,
                   c.category, c.description, c.priority, c.status, c.resolution_notes,
                   c.resolved_by_admin_id, c.created_at, c.resolved_at
            FROM complaints c
            INNER JOIN students s ON s.student_id = c.student_id
            """;

        if (!string.IsNullOrWhiteSpace(status))
        {
            sql += " WHERE c.status = @status";
        }

        sql += " ORDER BY c.created_at DESC;";

        await using var command = new MySqlCommand(sql, connection);
        if (!string.IsNullOrWhiteSpace(status))
        {
            command.Parameters.AddWithValue("@status", status);
        }

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var complaints = new List<Complaint>();
        while (await reader.ReadAsync(cancellationToken))
        {
            complaints.Add(MapComplaint(reader));
        }

        return complaints;
    }

    public async Task<Complaint> CreateAsync(CreateComplaintRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        var complaintCode = $"CMP-{DateTime.UtcNow:yyMMddHHmmssfff}";

        const string sql = """
            INSERT INTO complaints (complaint_code, student_id, title, category, description, priority, status)
            VALUES (@complaintCode, @studentId, @title, @category, @description, @priority, 'Open');
            SELECT LAST_INSERT_ID();
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@complaintCode", complaintCode);
        command.Parameters.AddWithValue("@studentId", request.StudentId);
        command.Parameters.AddWithValue("@title", request.Title);
        command.Parameters.AddWithValue("@category", request.Category);
        command.Parameters.AddWithValue("@description", request.Description);
        command.Parameters.AddWithValue("@priority", request.Priority);

        var complaintId = Convert.ToInt32(await command.ExecuteScalarAsync(cancellationToken));
        var complaint = await GetByIdAsync(complaintId, cancellationToken);

        return complaint ?? throw new InvalidOperationException("Complaint was created but could not be loaded.");
    }

    public async Task<bool> UpdateStatusAsync(int complaintId, UpdateComplaintStatusRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        const string sql = """
            UPDATE complaints
            SET status = @status,
                resolution_notes = @resolutionNotes,
                resolved_by_admin_id = @adminId,
                resolved_at = CASE WHEN @status IN ('Resolved', 'Closed') THEN NOW() ELSE NULL END
            WHERE complaint_id = @complaintId;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@status", request.Status);
        command.Parameters.AddWithValue("@resolutionNotes", string.IsNullOrWhiteSpace(request.ResolutionNotes) ? DBNull.Value : request.ResolutionNotes);
        command.Parameters.AddWithValue("@adminId", request.AdminId.HasValue ? request.AdminId.Value : DBNull.Value);
        command.Parameters.AddWithValue("@complaintId", complaintId);

        return await command.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    private async Task<Complaint?> GetByIdAsync(int complaintId, CancellationToken cancellationToken)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT c.complaint_id, c.complaint_code, c.student_id, s.full_name AS student_name, c.title,
                   c.category, c.description, c.priority, c.status, c.resolution_notes,
                   c.resolved_by_admin_id, c.created_at, c.resolved_at
            FROM complaints c
            INNER JOIN students s ON s.student_id = c.student_id
            WHERE c.complaint_id = @complaintId
            LIMIT 1;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@complaintId", complaintId);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        return await reader.ReadAsync(cancellationToken) ? MapComplaint(reader) : null;
    }

    private static Complaint MapComplaint(MySqlDataReader reader)
    {
        return new Complaint
        {
            ComplaintId = reader.GetInt32Value("complaint_id"),
            ComplaintCode = reader.GetStringValue("complaint_code"),
            StudentId = reader.GetInt32Value("student_id"),
            StudentName = reader.GetStringValue("student_name"),
            Title = reader.GetStringValue("title"),
            Category = reader.GetStringValue("category"),
            Description = reader.GetStringValue("description"),
            Priority = reader.GetStringValue("priority"),
            Status = reader.GetStringValue("status"),
            ResolutionNotes = reader.GetStringValue("resolution_notes"),
            ResolvedByAdminId = reader.GetNullableInt32Value("resolved_by_admin_id"),
            CreatedAt = reader.GetDateTimeValue("created_at"),
            ResolvedAt = reader.GetNullableDateTimeValue("resolved_at")
        };
    }
}
