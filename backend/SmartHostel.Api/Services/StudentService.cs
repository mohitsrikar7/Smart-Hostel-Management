using MySqlConnector;
using SmartHostel.Api.Contracts.Students;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IStudentService
{
    Task<IReadOnlyList<Student>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Student?> GetByIdAsync(int studentId, CancellationToken cancellationToken = default);
    Task<Student> CreateAsync(CreateStudentRequest request, CancellationToken cancellationToken = default);
    Task<bool> UpdateStatusAsync(int studentId, string accountStatus, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int studentId, CancellationToken cancellationToken = default);
}

public sealed class StudentService : IStudentService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public StudentService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<IReadOnlyList<Student>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT student_id, enrollment_no, full_name, email, phone, course, guardian_name,
                   guardian_phone, gender, check_in_date, block_name, room_id, fee_status, account_status
            FROM students
            ORDER BY student_id DESC;
            """;

        await using var command = new MySqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var students = new List<Student>();
        while (await reader.ReadAsync(cancellationToken))
        {
            students.Add(MapStudent(reader));
        }

        return students;
    }

    public async Task<Student?> GetByIdAsync(int studentId, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT student_id, enrollment_no, full_name, email, phone, course, guardian_name,
                   guardian_phone, gender, check_in_date, block_name, room_id, fee_status, account_status
            FROM students
            WHERE student_id = @studentId
            LIMIT 1;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@studentId", studentId);

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken) ? MapStudent(reader) : null;
    }

    public async Task<Student> CreateAsync(CreateStudentRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        const string sql = """
            INSERT INTO students (
                enrollment_no, full_name, email, phone, course, guardian_name, guardian_phone, gender,
                check_in_date, block_name, room_id, fee_status, account_status, password_hash
            ) VALUES (
                @enrollmentNo, @fullName, @email, @phone, @course, @guardianName, @guardianPhone, @gender,
                @checkInDate, @blockName, @roomId, @feeStatus, @accountStatus, SHA2(@password, 256)
            );
            SELECT LAST_INSERT_ID();
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@enrollmentNo", request.EnrollmentNo);
        command.Parameters.AddWithValue("@fullName", request.FullName);
        command.Parameters.AddWithValue("@email", request.Email);
        command.Parameters.AddWithValue("@phone", request.Phone);
        command.Parameters.AddWithValue("@course", request.Course);
        command.Parameters.AddWithValue("@guardianName", request.GuardianName);
        command.Parameters.AddWithValue("@guardianPhone", request.GuardianPhone);
        command.Parameters.AddWithValue("@gender", request.Gender);
        command.Parameters.AddWithValue("@checkInDate", request.CheckInDate);
        command.Parameters.AddWithValue("@blockName", request.BlockName);
        command.Parameters.AddWithValue("@roomId", request.RoomId.HasValue ? request.RoomId.Value : DBNull.Value);
        command.Parameters.AddWithValue("@feeStatus", request.FeeStatus);
        command.Parameters.AddWithValue("@accountStatus", request.AccountStatus);
        command.Parameters.AddWithValue("@password", request.Password);

        var insertedId = Convert.ToInt32(await command.ExecuteScalarAsync(cancellationToken));
        var student = await GetByIdAsync(insertedId, cancellationToken);

        return student ?? throw new InvalidOperationException("Student was created but could not be loaded.");
    }

    public async Task<bool> UpdateStatusAsync(int studentId, string accountStatus, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var command = new MySqlCommand(
            "UPDATE students SET account_status = @accountStatus WHERE student_id = @studentId",
            connection);

        command.Parameters.AddWithValue("@studentId", studentId);
        command.Parameters.AddWithValue("@accountStatus", accountStatus);

        return await command.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    public async Task<bool> DeleteAsync(int studentId, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var command = new MySqlCommand("DELETE FROM students WHERE student_id = @studentId", connection);
        command.Parameters.AddWithValue("@studentId", studentId);
        return await command.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    private static Student MapStudent(MySqlDataReader reader)
    {
        return new Student
        {
            StudentId = reader.GetInt32Value("student_id"),
            EnrollmentNo = reader.GetStringValue("enrollment_no"),
            FullName = reader.GetStringValue("full_name"),
            Email = reader.GetStringValue("email"),
            Phone = reader.GetStringValue("phone"),
            Course = reader.GetStringValue("course"),
            GuardianName = reader.GetStringValue("guardian_name"),
            GuardianPhone = reader.GetStringValue("guardian_phone"),
            Gender = reader.GetStringValue("gender"),
            CheckInDate = reader.GetDateTimeValue("check_in_date"),
            BlockName = reader.GetStringValue("block_name"),
            RoomId = reader.GetNullableInt32Value("room_id"),
            FeeStatus = reader.GetStringValue("fee_status"),
            AccountStatus = reader.GetStringValue("account_status")
        };
    }
}
