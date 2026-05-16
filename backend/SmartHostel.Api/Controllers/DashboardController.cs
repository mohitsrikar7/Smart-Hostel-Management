using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Dashboard;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
public sealed class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("overview")]
    public async Task<ActionResult<DashboardOverview>> GetOverview(CancellationToken cancellationToken)
    {
        return Ok(await _dashboardService.GetOverviewAsync(cancellationToken));
    }

    [HttpGet("room-utilization")]
    public async Task<ActionResult<IReadOnlyList<ReportMetricResponse>>> GetRoomUtilization(CancellationToken cancellationToken)
    {
        return Ok((await _dashboardService.GetRoomUtilizationAsync(cancellationToken))
            .Select(metric => new ReportMetricResponse(metric.Label, metric.Value)));
    }

    [HttpGet("complaint-statistics")]
    public async Task<ActionResult<IReadOnlyList<ReportMetricResponse>>> GetComplaintStatistics(CancellationToken cancellationToken)
    {
        return Ok((await _dashboardService.GetComplaintStatisticsAsync(cancellationToken))
            .Select(metric => new ReportMetricResponse(metric.Label, metric.Value)));
    }

    [HttpGet("fee-summary")]
    public async Task<ActionResult<IReadOnlyList<ReportMetricResponse>>> GetFeeSummary(CancellationToken cancellationToken)
    {
        return Ok((await _dashboardService.GetFeeCollectionSummaryAsync(cancellationToken))
            .Select(metric => new ReportMetricResponse(metric.Label, metric.Value)));
    }
}
