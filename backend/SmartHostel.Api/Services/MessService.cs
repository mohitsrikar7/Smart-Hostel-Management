using MySqlConnector;
using SmartHostel.Api.Contracts.Mess;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IMessService
{
    Task<MessAttendanceRecord> MarkAsync(MarkMessAttendanceRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MessAttendanceRecord>> GetByDateAsync(DateTime attendanceDate, CancellationToken cancellationToken = default);
}

public sealed class MessService : IMessService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public MessService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<MessAttendanceRecord> MarkAsync(MarkMessAttendanceRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            INSERT INTO mess_attendance (student_id, attendance_date, meal_type, attendance_status)
            VALUES (@studentId, @attendanceDate, @mealType, @attendanceStatus)
            ON DUPLICATE KEY UPDATE
                attendance_status = VALUES(attendance_status),
                marked_at = CURRENT_TIMESTAMP;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@studentId", request.StudentId);
        command.Parameters.AddWithValue("@attendanceDate", request.AttendanceDate.Date);
        command.Parameters.AddWithValue("@mealType", request.MealType);
        command.Parameters.AddWithValue("@attendanceStatus", request.AttendanceStatus);
        await command.ExecuteNonQueryAsync(cancellationToken);

        const string loadSql = """
            SELECT m.attendance_id, m.student_id, s.full_name AS student_name, m.attendance_date,
                   m.meal_type, m.attendance_status, m.marked_at
            FROM mess_attendance m
            INNER JOIN students s ON s.student_id = m.student_id
            WHERE m.student_id = @studentId AND m.attendance_date = @attendanceDate AND m.meal_type = @mealType
            LIMIT 1;
            """;

        await using var loadCommand = new MySqlCommand(loadSql, connection);
        loadCommand.Parameters.AddWithValue("@studentId", request.StudentId);
        loadCommand.Parameters.AddWithValue("@attendanceDate", request.AttendanceDate.Date);
        loadCommand.Parameters.AddWithValue("@mealType", request.MealType);

        await using var reader = await loadCommand.ExecuteReaderAsync(cancellationToken);
        if (!await reader.ReadAsync(cancellationToken))
        {
            throw new InvalidOperationException("Mess attendance was saved but could not be loaded.");
        }

        return MapAttendance(reader);
    }

    public async Task<IReadOnlyList<MessAttendanceRecord>> GetByDateAsync(DateTime attendanceDate, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT m.attendance_id, m.student_id, s.full_name AS student_name, m.attendance_date,
                   m.meal_type, m.attendance_status, m.marked_at
            FROM mess_attendance m
            INNER JOIN students s ON s.student_id = m.student_id
            WHERE m.attendance_date = @attendanceDate
            ORDER BY m.meal_type, s.full_name;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@attendanceDate", attendanceDate.Date);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var items = new List<MessAttendanceRecord>();
        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(MapAttendance(reader));
        }

        return items;
    }

    private static MessAttendanceRecord MapAttendance(MySqlDataReader reader)
    {
        return new MessAttendanceRecord
        {
            AttendanceId = reader.GetInt32Value("attendance_id"),
            StudentId = reader.GetInt32Value("student_id"),
            StudentName = reader.GetStringValue("student_name"),
            AttendanceDate = reader.GetDateTimeValue("attendance_date"),
            MealType = reader.GetStringValue("meal_type"),
            AttendanceStatus = reader.GetStringValue("attendance_status"),
            MarkedAt = reader.GetDateTimeValue("marked_at")
        };
    }
}
