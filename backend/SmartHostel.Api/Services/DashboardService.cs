using MySqlConnector;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IDashboardService
{
    Task<DashboardOverview> GetOverviewAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ReportMetric>> GetRoomUtilizationAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ReportMetric>> GetComplaintStatisticsAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ReportMetric>> GetFeeCollectionSummaryAsync(CancellationToken cancellationToken = default);
}

public sealed class DashboardService : IDashboardService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public DashboardService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<DashboardOverview> GetOverviewAsync(CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        var overview = new DashboardOverview
        {
            TotalStudents = await ExecuteCountAsync(connection, "SELECT COUNT(*) FROM students WHERE account_status IN ('active', 'pending')", cancellationToken),
            AvailableRooms = await ExecuteCountAsync(connection, "SELECT COUNT(*) FROM rooms WHERE current_occupancy < capacity", cancellationToken),
            OccupiedRooms = await ExecuteCountAsync(connection, "SELECT COUNT(*) FROM rooms WHERE current_occupancy > 0", cancellationToken),
            PendingComplaints = await ExecuteCountAsync(connection, "SELECT COUNT(*) FROM complaints WHERE status IN ('Open', 'In Progress')", cancellationToken),
            StudentsWithDues = await ExecuteCountAsync(connection, "SELECT COUNT(*) FROM payments WHERE payment_status IN ('Pending', 'Partial')", cancellationToken)
        };

        return overview;
    }

    public async Task<IReadOnlyList<ReportMetric>> GetRoomUtilizationAsync(CancellationToken cancellationToken = default)
    {
        return await LoadMetricsAsync(
            """
            SELECT block_name AS label, CONCAT(SUM(current_occupancy), '/', SUM(capacity)) AS value
            FROM rooms
            GROUP BY block_name
            ORDER BY block_name;
            """,
            cancellationToken);
    }

    public async Task<IReadOnlyList<ReportMetric>> GetComplaintStatisticsAsync(CancellationToken cancellationToken = default)
    {
        return await LoadMetricsAsync(
            """
            SELECT status AS label, CAST(COUNT(*) AS CHAR) AS value
            FROM complaints
            GROUP BY status
            ORDER BY FIELD(status, 'Open', 'In Progress', 'Resolved', 'Closed');
            """,
            cancellationToken);
    }

    public async Task<IReadOnlyList<ReportMetric>> GetFeeCollectionSummaryAsync(CancellationToken cancellationToken = default)
    {
        return await LoadMetricsAsync(
            """
            SELECT DATE_FORMAT(billing_month, '%b %Y') AS label,
                   CONCAT('Due: ', ROUND(SUM(amount_due), 2), ' | Paid: ', ROUND(SUM(amount_paid), 2)) AS value
            FROM payments
            GROUP BY billing_month
            ORDER BY billing_month DESC;
            """,
            cancellationToken);
    }

    private async Task<long> ExecuteCountAsync(MySqlConnection connection, string sql, CancellationToken cancellationToken)
    {
        await using var command = new MySqlCommand(sql, connection);
        var value = await command.ExecuteScalarAsync(cancellationToken);
        return Convert.ToInt64(value ?? 0);
    }

    private async Task<IReadOnlyList<ReportMetric>> LoadMetricsAsync(string sql, CancellationToken cancellationToken)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        await using var command = new MySqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var metrics = new List<ReportMetric>();
        while (await reader.ReadAsync(cancellationToken))
        {
            metrics.Add(new ReportMetric
            {
                Label = reader.GetStringValue("label"),
                Value = reader.GetStringValue("value")
            });
        }

        return metrics;
    }
}
