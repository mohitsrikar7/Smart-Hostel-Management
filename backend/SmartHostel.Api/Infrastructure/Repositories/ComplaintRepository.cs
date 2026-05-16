using MySqlConnector;
using SmartHostel.Api.Common;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Infrastructure.Repositories;

public interface IComplaintRepository : IReadRepository<Complaint>
{
    Task<IReadOnlyList<Complaint>> GetByStatusAsync(string status, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Complaint>> GetByStudentAsync(int studentId, CancellationToken cancellationToken = default);
    Task<int> CreateAsync(Complaint entity, CancellationToken cancellationToken = default);
    Task<bool> UpdateStatusAsync(int complaintId, string status, string? resolutionNotes, int? resolvedByAdminId, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}

public sealed class ComplaintRepository : IComplaintRepository
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public ComplaintRepository(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    private const string SelectColumns = """
        c.complaint_id, c.complaint_code, c.student_id,
        s.full_name AS student_name, c.title, c.category, c.description,
        c.priority, c.status, c.resolution_notes, c.resolved_by_admin_id,
        c.created_at, c.resolved_at
        """;

    private const string FromJoin = "FROM complaints c LEFT JOIN students s ON c.student_id = s.student_id";

    public async Task<IReadOnlyList<Complaint>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} {FromJoin} ORDER BY c.created_at DESC;", conn);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Complaint>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<PagedResult<Complaint>> GetPagedAsync(int page, int pageSize, CancellationToken cancellationToken = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var offset = (page - 1) * pageSize;

        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var countCmd = new MySqlCommand("SELECT COUNT(*) FROM complaints;", conn);
        var total = Convert.ToInt32(await countCmd.ExecuteScalarAsync(cancellationToken));

        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} {FromJoin} ORDER BY c.created_at DESC LIMIT @ps OFFSET @off;", conn);
        cmd.Parameters.AddWithValue("@ps", pageSize);
        cmd.Parameters.AddWithValue("@off", offset);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var items = new List<Complaint>();
        while (await reader.ReadAsync(cancellationToken))
            items.Add(Map(reader));

        return new PagedResult<Complaint> { Items = items, Page = page, PageSize = pageSize, TotalCount = total };
    }

    public async Task<Complaint?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} {FromJoin} WHERE c.complaint_id = @id LIMIT 1;", conn);
        cmd.Parameters.AddWithValue("@id", id);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken) ? Map(reader) : null;
    }

    public async Task<IReadOnlyList<Complaint>> GetByStatusAsync(string status, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} {FromJoin} WHERE c.status = @status ORDER BY c.created_at DESC;", conn);
        cmd.Parameters.AddWithValue("@status", status);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Complaint>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<IReadOnlyList<Complaint>> GetByStudentAsync(int studentId, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} {FromJoin} WHERE c.student_id = @sid ORDER BY c.created_at DESC;", conn);
        cmd.Parameters.AddWithValue("@sid", studentId);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Complaint>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<int> CreateAsync(Complaint entity, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand("""
            INSERT INTO complaints (complaint_code, student_id, title, category, description, priority, status, created_at)
            VALUES (@code, @sid, @title, @category, @desc, @priority, 'Open', NOW());
            SELECT LAST_INSERT_ID();
            """, conn);
        cmd.Parameters.AddWithValue("@code", entity.ComplaintCode);
        cmd.Parameters.AddWithValue("@sid", entity.StudentId);
        cmd.Parameters.AddWithValue("@title", entity.Title);
        cmd.Parameters.AddWithValue("@category", entity.Category);
        cmd.Parameters.AddWithValue("@desc", entity.Description);
        cmd.Parameters.AddWithValue("@priority", entity.Priority);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync(cancellationToken));
    }

    public async Task<bool> UpdateStatusAsync(int complaintId, string status, string? resolutionNotes, int? resolvedByAdminId, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand("""
            UPDATE complaints
            SET status = @status,
                resolution_notes = @notes,
                resolved_by_admin_id = @adminId,
                resolved_at = CASE WHEN @status = 'Resolved' THEN NOW() ELSE resolved_at END
            WHERE complaint_id = @id;
            """, conn);
        cmd.Parameters.AddWithValue("@status", status);
        cmd.Parameters.AddWithValue("@notes", (object?)resolutionNotes ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@adminId", (object?)resolvedByAdminId ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@id", complaintId);
        return await cmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    public async Task<bool> UpdateAsync(Complaint entity, CancellationToken cancellationToken = default)
        => await UpdateStatusAsync(entity.ComplaintId, entity.Status, entity.ResolutionNotes, entity.ResolvedByAdminId, cancellationToken);

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand("DELETE FROM complaints WHERE complaint_id = @id;", conn);
        cmd.Parameters.AddWithValue("@id", id);
        return await cmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    private static Complaint Map(MySqlDataReader r) => new()
    {
        ComplaintId        = r.GetInt32Value("complaint_id"),
        ComplaintCode      = r.GetStringValue("complaint_code"),
        StudentId          = r.GetInt32Value("student_id"),
        StudentName        = r.GetStringValue("student_name"),
        Title              = r.GetStringValue("title"),
        Category           = r.GetStringValue("category"),
        Description        = r.GetStringValue("description"),
        Priority           = r.GetStringValue("priority"),
        Status             = r.GetStringValue("status"),
        ResolutionNotes    = r.IsDBNull(r.GetOrdinal("resolution_notes")) ? null : r.GetString("resolution_notes"),
        ResolvedByAdminId  = r.GetNullableInt32Value("resolved_by_admin_id"),
        CreatedAt          = r.GetDateTimeValue("created_at"),
        ResolvedAt         = r.IsDBNull(r.GetOrdinal("resolved_at")) ? null : r.GetDateTime("resolved_at")
    };
}
