using MySqlConnector;

namespace SmartHostel.Api.Infrastructure;

public interface IMySqlConnectionFactory
{
    Task<MySqlConnection> CreateOpenConnectionAsync(CancellationToken cancellationToken = default);
}
