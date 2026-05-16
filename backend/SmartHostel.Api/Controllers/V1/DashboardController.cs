using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Dashboard;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/dashboard")]
[Authorize]
public sealed class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    /// <summary>Get high-level KPI counts for the overview dashboard.</summary>
    [HttpGet("overview")]
    [ProducesResponseType(typeof(DashboardOverview), StatusCodes.Status200OK)]
    public async Task<ActionResult<DashboardOverview>> GetOverview(CancellationToken cancellationToken)
        => Ok(await _dashboardService.GetOverviewAsync(cancellationToken));

    /// <summary>Get block-wise room utilization metrics for the bar chart.</summary>
    [HttpGet("room-utilization")]
    [ProducesResponseType(typeof(IReadOnlyList<ReportMetricResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ReportMetricResponse>>> GetRoomUtilization(CancellationToken cancellationToken)
        => Ok((await _dashboardService.GetRoomUtilizationAsync(cancellationToken))
            .Select(m => new ReportMetricResponse(m.Label, m.Value)));

    /// <summary>Get complaint statistics by status for the donut chart.</summary>
    [HttpGet("complaint-statistics")]
    [ProducesResponseType(typeof(IReadOnlyList<ReportMetricResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ReportMetricResponse>>> GetComplaintStatistics(CancellationToken cancellationToken)
        => Ok((await _dashboardService.GetComplaintStatisticsAsync(cancellationToken))
            .Select(m => new ReportMetricResponse(m.Label, m.Value)));

    /// <summary>Get fee collection summary by billing month for the area chart.</summary>
    [HttpGet("fee-summary")]
    [ProducesResponseType(typeof(IReadOnlyList<ReportMetricResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ReportMetricResponse>>> GetFeeSummary(CancellationToken cancellationToken)
        => Ok((await _dashboardService.GetFeeCollectionSummaryAsync(cancellationToken))
            .Select(m => new ReportMetricResponse(m.Label, m.Value)));
}
