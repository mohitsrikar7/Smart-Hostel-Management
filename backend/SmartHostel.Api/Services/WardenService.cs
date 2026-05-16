using MySqlConnector;
using SmartHostel.Api.Contracts.Wardens;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IWardenService
{
    Task<IReadOnlyList<Warden>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Warden> CreateAsync(CreateWardenRequest request, CancellationToken cancellationToken = default);
    Task<bool> DeactivateAsync(int wardenId, CancellationToken cancellationToken = default);
}

public sealed class WardenService : IWardenService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public WardenService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<IReadOnlyList<Warden>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT warden_id, full_name, email, phone, assigned_block, shift_timing, employment_status
            FROM wardens
            ORDER BY assigned_block, full_name;
            """;

        await using var command = new MySqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var wardens = new List<Warden>();
        while (await reader.ReadAsync(cancellationToken))
        {
            wardens.Add(MapWarden(reader));
        }

        return wardens;
    }

    public async Task<Warden> CreateAsync(CreateWardenRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            INSERT INTO wardens (full_name, email, phone, assigned_block, shift_timing, employment_status)
            VALUES (@fullName, @email, @phone, @assignedBlock, @shiftTiming, @employmentStatus);
            SELECT LAST_INSERT_ID();
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@fullName", request.FullName);
        command.Parameters.AddWithValue("@email", request.Email);
        command.Parameters.AddWithValue("@phone", request.Phone);
        command.Parameters.AddWithValue("@assignedBlock", request.AssignedBlock);
        command.Parameters.AddWithValue("@shiftTiming", request.ShiftTiming);
        command.Parameters.AddWithValue("@employmentStatus", request.EmploymentStatus);

        var insertedId = Convert.ToInt32(await command.ExecuteScalarAsync(cancellationToken));
        var warden = await GetByIdAsync(insertedId, cancellationToken);

        return warden ?? throw new InvalidOperationException("Warden was created but could not be loaded.");
    }

    public async Task<bool> DeactivateAsync(int wardenId, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var command = new MySqlCommand(
            "UPDATE wardens SET employment_status = 'Inactive' WHERE warden_id = @wardenId",
            connection);
        command.Parameters.AddWithValue("@wardenId", wardenId);
        return await command.ExecuteNonQueryAsync(cancellationToken) > 0;
    }

    private async Task<Warden?> GetByIdAsync(int wardenId, CancellationToken cancellationToken)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var command = new MySqlCommand(
            """
            SELECT warden_id, full_name, email, phone, assigned_block, shift_timing, employment_status
            FROM wardens
            WHERE warden_id = @wardenId
            LIMIT 1;
            """,
            connection);
        command.Parameters.AddWithValue("@wardenId", wardenId);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        return await reader.ReadAsync(cancellationToken) ? MapWarden(reader) : null;
    }

    private static Warden MapWarden(MySqlDataReader reader)
    {
        return new Warden
        {
            WardenId = reader.GetInt32Value("warden_id"),
            FullName = reader.GetStringValue("full_name"),
            Email = reader.GetStringValue("email"),
            Phone = reader.GetStringValue("phone"),
            AssignedBlock = reader.GetStringValue("assigned_block"),
            ShiftTiming = reader.GetStringValue("shift_timing"),
            EmploymentStatus = reader.GetStringValue("employment_status")
        };
    }
}
