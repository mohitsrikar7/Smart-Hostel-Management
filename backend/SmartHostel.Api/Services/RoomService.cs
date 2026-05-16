using MySqlConnector;
using SmartHostel.Api.Contracts.Rooms;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IRoomService
{
    Task<IReadOnlyList<Room>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Room>> GetAvailableAsync(CancellationToken cancellationToken = default);
    Task<RoomAllocationResult> AllocateAsync(AllocateRoomRequest request, CancellationToken cancellationToken = default);
}

public sealed class RoomService : IRoomService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public RoomService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<IReadOnlyList<Room>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await GetRoomsAsync(
            """
            SELECT room_id, room_number, block_name, room_type, floor_no, capacity, current_occupancy, monthly_fee, warden_id
            FROM rooms
            ORDER BY block_name, room_number;
            """,
            cancellationToken);
    }

    public async Task<IReadOnlyList<Room>> GetAvailableAsync(CancellationToken cancellationToken = default)
    {
        return await GetRoomsAsync(
            """
            SELECT room_id, room_number, block_name, room_type, floor_no, capacity, current_occupancy, monthly_fee, warden_id
            FROM rooms
            WHERE current_occupancy < capacity
            ORDER BY block_name, room_number;
            """,
            cancellationToken);
    }

    public async Task<RoomAllocationResult> AllocateAsync(AllocateRoomRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);

        int? currentRoomId = null;

        await using (var studentCommand = new MySqlCommand(
            "SELECT room_id FROM students WHERE student_id = @studentId LIMIT 1 FOR UPDATE",
            connection,
            transaction))
        {
            studentCommand.Parameters.AddWithValue("@studentId", request.StudentId);
            var roomValue = await studentCommand.ExecuteScalarAsync(cancellationToken);
            if (roomValue is null)
            {
                throw new KeyNotFoundException($"Student {request.StudentId} was not found.");
            }

            if (roomValue != DBNull.Value)
            {
                currentRoomId = Convert.ToInt32(roomValue);
            }
        }

        Room? targetRoom;
        await using (var roomCommand = new MySqlCommand(
            """
            SELECT room_id, room_number, block_name, room_type, floor_no, capacity, current_occupancy, monthly_fee, warden_id
            FROM rooms
            WHERE room_id = @roomId
            LIMIT 1 FOR UPDATE;
            """,
            connection,
            transaction))
        {
            roomCommand.Parameters.AddWithValue("@roomId", request.RoomId);
            await using var reader = await roomCommand.ExecuteReaderAsync(cancellationToken);

            if (!await reader.ReadAsync(cancellationToken))
            {
                throw new KeyNotFoundException($"Room {request.RoomId} was not found.");
            }

            targetRoom = MapRoom(reader);
        }

        if (targetRoom.CurrentOccupancy >= targetRoom.Capacity && currentRoomId != request.RoomId)
        {
            throw new InvalidOperationException("Selected room is already at full capacity.");
        }

        if (currentRoomId.HasValue && currentRoomId.Value != request.RoomId)
        {
            await using var releaseCommand = new MySqlCommand(
                "UPDATE rooms SET current_occupancy = GREATEST(current_occupancy - 1, 0) WHERE room_id = @currentRoomId",
                connection,
                transaction);
            releaseCommand.Parameters.AddWithValue("@currentRoomId", currentRoomId.Value);
            await releaseCommand.ExecuteNonQueryAsync(cancellationToken);
        }

        var nextOccupancy = targetRoom.CurrentOccupancy;
        if (currentRoomId != request.RoomId)
        {
            await using var occupancyCommand = new MySqlCommand(
                "UPDATE rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = @roomId",
                connection,
                transaction);
            occupancyCommand.Parameters.AddWithValue("@roomId", request.RoomId);
            await occupancyCommand.ExecuteNonQueryAsync(cancellationToken);
            nextOccupancy += 1;
        }

        await using (var assignCommand = new MySqlCommand(
            """
            UPDATE students
            SET room_id = @roomId,
                block_name = @blockName,
                check_in_date = @allocationDate,
                account_status = 'active'
            WHERE student_id = @studentId;
            """,
            connection,
            transaction))
        {
            assignCommand.Parameters.AddWithValue("@roomId", request.RoomId);
            assignCommand.Parameters.AddWithValue("@blockName", targetRoom.BlockName);
            assignCommand.Parameters.AddWithValue("@allocationDate", request.AllocationDate);
            assignCommand.Parameters.AddWithValue("@studentId", request.StudentId);
            await assignCommand.ExecuteNonQueryAsync(cancellationToken);
        }

        await transaction.CommitAsync(cancellationToken);

        return new RoomAllocationResult
        {
            StudentId = request.StudentId,
            RoomId = targetRoom.RoomId,
            RoomNumber = targetRoom.RoomNumber,
            BlockName = targetRoom.BlockName,
            Capacity = targetRoom.Capacity,
            CurrentOccupancy = nextOccupancy
        };
    }

    private async Task<IReadOnlyList<Room>> GetRoomsAsync(string sql, CancellationToken cancellationToken)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var command = new MySqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var rooms = new List<Room>();
        while (await reader.ReadAsync(cancellationToken))
        {
            rooms.Add(MapRoom(reader));
        }

        return rooms;
    }

    private static Room MapRoom(MySqlDataReader reader)
    {
        return new Room
        {
            RoomId = reader.GetInt32Value("room_id"),
            RoomNumber = reader.GetStringValue("room_number"),
            BlockName = reader.GetStringValue("block_name"),
            RoomType = reader.GetStringValue("room_type"),
            FloorNo = reader.GetInt32Value("floor_no"),
            Capacity = reader.GetInt32Value("capacity"),
            CurrentOccupancy = reader.GetInt32Value("current_occupancy"),
            MonthlyFee = reader.GetDecimalValue("monthly_fee"),
            WardenId = reader.GetNullableInt32Value("warden_id")
        };
    }
}
