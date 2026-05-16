using MySqlConnector;
using SmartHostel.Api.Common;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Infrastructure.Repositories;

public interface IStudentRepository : IRepository<Student>
{
    Task<Student?> GetByEnrollmentAsync(string enrollmentNo, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Student>> GetByBlockAsync(string blockName, CancellationToken cancellationToken = default);
    Task<bool> UpdateStatusAsync(int studentId, string accountStatus, CancellationToken cancellationToken = default);
    Task<bool> UpdateFeeStatusAsync(int studentId, string feeStatus, CancellationToken cancellationToken = default);
}

public sealed class StudentRepository : IStudentRepository
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public StudentRepository(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    private const string SelectColumns = """
        student_id, enrollment_no, full_name, email, phone, course,
        guardian_name, guardian_phone, gender, check_in_date,
        block_name, room_id, fee_status, account_status
        """;

    public async Task<IReadOnlyList<Student>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM students ORDER BY student_id DESC;", conn);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Student>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<PagedResult<Student>> GetPagedAsync(int page, int pageSize, CancellationToken cancellationToken = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var offset = (page - 1) * pageSize;

        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        // Get total count
        await using var countCmd = new MySqlCommand(
            "SELECT COUNT(*) FROM students WHERE account_status IN ('active', 'pending');", conn);
        var total = Convert.ToInt32(await countCmd.ExecuteScalarAsync(cancellationToken));

        // Get page
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM students WHERE account_status IN ('active','pending') " +
            $"ORDER BY student_id DESC LIMIT @pageSize OFFSET @offset;", conn);
        cmd.Parameters.AddWithValue("@pageSize", pageSize);
        cmd.Parameters.AddWithValue("@offset", offset);

        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var items = new List<Student>();
        while (await reader.ReadAsync(cancellationToken))
            items.Add(Map(reader));

        return new PagedResult<Student>
        {
            Items = items, Page = page, PageSize = pageSize, TotalCount = total
        };
    }

    public async Task<Student?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM students WHERE student_id = @id LIMIT 1;", conn);
        cmd.Parameters.AddWithValue("@id", id);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken) ? Map(reader) : null;
    }

    public async Task<Student?> GetByEnrollmentAsync(string enrollmentNo, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM students WHERE enrollment_no = @en LIMIT 1;", conn);
        cmd.Parameters.AddWithValue("@en", enrollmentNo);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken) ? Map(reader) : null;
    }

    public async Task<IReadOnlyList<Student>> GetByBlockAsync(string blockName, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM students WHERE block_name = @block ORDER BY full_name;", conn);
        cmd.Parameters.AddWithValue("@block", blockName);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Student>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<int> CreateAsync(Student entity, CancellationToken cancellationToken = default)
    {
        // Students created via service layer with password — see StudentService
        throw new NotSupportedException("Use StudentService.CreateAsync for student creation (requires password).");
    }

    public async Task<bool> UpdateAsync(Student entity, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand("""
            UPDATE students SET
                full_name = @fullName, email = @email, phone = @phone,
                course = @course, block_name = @blockName, fee_status = @feeStatus,
                account_status = @accountStatus
            WHERE student_id = @id;
            """, conn);
        cmd.Parameters.AddWithValue("@fullName", entity.FullName);
        cmd.Parameters.AddWithValue("@email", entity.Email);
        cmd.Parameters.AddWithValue("@phone", entity.Phone);
        cmd.Parameters.AddWithValue("@course", entity.Course);
        cmd.Parameters.AddWithValue("@blockName", entity.BlockName);
        cmd.Parameters.AddWithValue("@feeStatus", entity.FeeStatus);
        cmd.Parameters.AddWithValue("@accountStatus", entity.AccountStatus);
        cmd.Parameters.AddWithValue("@id", entity.StudentId);
        return await cmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand("DELETE FROM students WHERE student_id = @id;", conn);
        cmd.Parameters.AddWithValue("@id", id);
        return await cmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    public async Task<bool> UpdateStatusAsync(int studentId, string accountStatus, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            "UPDATE students SET account_status = @s WHERE student_id = @id;", conn);
        cmd.Parameters.AddWithValue("@s", accountStatus);
        cmd.Parameters.AddWithValue("@id", studentId);
        return await cmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    public async Task<bool> UpdateFeeStatusAsync(int studentId, string feeStatus, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            "UPDATE students SET fee_status = @s WHERE student_id = @id;", conn);
        cmd.Parameters.AddWithValue("@s", feeStatus);
        cmd.Parameters.AddWithValue("@id", studentId);
        return await cmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    private static Student Map(MySqlDataReader r) => new()
    {
        StudentId     = r.GetInt32Value("student_id"),
        EnrollmentNo  = r.GetStringValue("enrollment_no"),
        FullName      = r.GetStringValue("full_name"),
        Email         = r.GetStringValue("email"),
        Phone         = r.GetStringValue("phone"),
        Course        = r.GetStringValue("course"),
        GuardianName  = r.GetStringValue("guardian_name"),
        GuardianPhone = r.GetStringValue("guardian_phone"),
        Gender        = r.GetStringValue("gender"),
        CheckInDate   = r.GetDateTimeValue("check_in_date"),
        BlockName     = r.GetStringValue("block_name"),
        RoomId        = r.GetNullableInt32Value("room_id"),
        FeeStatus     = r.GetStringValue("fee_status"),
        AccountStatus = r.GetStringValue("account_status")
    };
}
