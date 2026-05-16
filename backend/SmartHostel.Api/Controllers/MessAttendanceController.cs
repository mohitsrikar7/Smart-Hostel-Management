using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Mess;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/mess-attendance")]
public sealed class MessAttendanceController : ControllerBase
{
    private readonly IMessService _messService;

    public MessAttendanceController(IMessService messService)
    {
        _messService = messService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<MessAttendanceRecord>>> GetByDate([FromQuery] DateTime date, CancellationToken cancellationToken)
    {
        return Ok(await _messService.GetByDateAsync(date, cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<MessAttendanceRecord>> MarkAttendance([FromBody] MarkMessAttendanceRequest request, CancellationToken cancellationToken)
    {
        var record = await _messService.MarkAsync(request, cancellationToken);
        return Ok(record);
    }
}
