using MySqlConnector;
using SmartHostel.Api.Common;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Infrastructure.Repositories;

public interface IRoomRepository : IReadRepository<Room>
{
    Task<IReadOnlyList<Room>> GetByBlockAsync(string blockName, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Room>> GetAvailableRoomsAsync(CancellationToken cancellationToken = default);
    Task<bool> AllocateStudentAsync(int roomId, int studentId, CancellationToken cancellationToken = default);
    Task<bool> DeallocateStudentAsync(int studentId, CancellationToken cancellationToken = default);
}

public sealed class RoomRepository : IRoomRepository
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public RoomRepository(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    private const string SelectColumns = """
        room_id, room_number, block_name, room_type, floor_no,
        capacity, current_occupancy, monthly_fee, warden_id
        """;

    public async Task<IReadOnlyList<Room>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM rooms ORDER BY block_name, room_number;", conn);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Room>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<PagedResult<Room>> GetPagedAsync(int page, int pageSize, CancellationToken cancellationToken = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var offset = (page - 1) * pageSize;

        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var countCmd = new MySqlCommand("SELECT COUNT(*) FROM rooms;", conn);
        var total = Convert.ToInt32(await countCmd.ExecuteScalarAsync(cancellationToken));

        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM rooms ORDER BY block_name, room_number LIMIT @ps OFFSET @off;", conn);
        cmd.Parameters.AddWithValue("@ps", pageSize);
        cmd.Parameters.AddWithValue("@off", offset);

        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var items = new List<Room>();
        while (await reader.ReadAsync(cancellationToken))
            items.Add(Map(reader));

        return new PagedResult<Room> { Items = items, Page = page, PageSize = pageSize, TotalCount = total };
    }

    public async Task<Room?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM rooms WHERE room_id = @id LIMIT 1;", conn);
        cmd.Parameters.AddWithValue("@id", id);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken) ? Map(reader) : null;
    }

    public async Task<IReadOnlyList<Room>> GetByBlockAsync(string blockName, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM rooms WHERE block_name = @block ORDER BY room_number;", conn);
        cmd.Parameters.AddWithValue("@block", blockName);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Room>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<IReadOnlyList<Room>> GetAvailableRoomsAsync(CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var cmd = new MySqlCommand(
            $"SELECT {SelectColumns} FROM rooms WHERE current_occupancy < capacity ORDER BY block_name, room_number;", conn);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        var list = new List<Room>();
        while (await reader.ReadAsync(cancellationToken))
            list.Add(Map(reader));
        return list;
    }

    public async Task<bool> AllocateStudentAsync(int roomId, int studentId, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        // Update student's room assignment
        await using var studentCmd = new MySqlCommand(
            "UPDATE students SET room_id = @roomId WHERE student_id = @studentId;", conn);
        studentCmd.Parameters.AddWithValue("@roomId", roomId);
        studentCmd.Parameters.AddWithValue("@studentId", studentId);
        var studentUpdated = await studentCmd.ExecuteNonQueryAsync(cancellationToken) > 0;

        // Increment room occupancy
        await using var roomCmd = new MySqlCommand(
            "UPDATE rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = @roomId AND current_occupancy < capacity;", conn);
        roomCmd.Parameters.AddWithValue("@roomId", roomId);
        var roomUpdated = await roomCmd.ExecuteNonQueryAsync(cancellationToken) > 0;

        return studentUpdated && roomUpdated;
    }

    public async Task<bool> DeallocateStudentAsync(int studentId, CancellationToken cancellationToken = default)
    {
        await using var conn = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        // Get current room
        await using var getRoomCmd = new MySqlCommand(
            "SELECT room_id FROM students WHERE student_id = @studentId;", conn);
        getRoomCmd.Parameters.AddWithValue("@studentId", studentId);
        var roomId = await getRoomCmd.ExecuteScalarAsync(cancellationToken);

        if (roomId is null or DBNull) return false;

        // Clear student's room
        await using var clearCmd = new MySqlCommand(
            "UPDATE students SET room_id = NULL WHERE student_id = @studentId;", conn);
        clearCmd.Parameters.AddWithValue("@studentId", studentId);
        await clearCmd.ExecuteNonQueryAsync(cancellationToken);

        // Decrement room occupancy
        await using var decrementCmd = new MySqlCommand(
            "UPDATE rooms SET current_occupancy = GREATEST(0, current_occupancy - 1) WHERE room_id = @roomId;", conn);
        decrementCmd.Parameters.AddWithValue("@roomId", roomId);
        return await decrementCmd.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    private static Room Map(MySqlDataReader r) => new()
    {
        RoomId           = r.GetInt32Value("room_id"),
        RoomNumber       = r.GetStringValue("room_number"),
        BlockName        = r.GetStringValue("block_name"),
        RoomType         = r.GetStringValue("room_type"),
        FloorNo          = r.GetInt32Value("floor_no"),
        Capacity         = r.GetInt32Value("capacity"),
        CurrentOccupancy = r.GetInt32Value("current_occupancy"),
        MonthlyFee       = r.GetDecimalValue("monthly_fee"),
        WardenId         = r.GetNullableInt32Value("warden_id")
    };
}
