using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Complaints;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/complaints")]
public sealed class ComplaintsController : ControllerBase
{
    private readonly IComplaintService _complaintService;

    public ComplaintsController(IComplaintService complaintService)
    {
        _complaintService = complaintService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<Complaint>>> GetComplaints([FromQuery] string? status, CancellationToken cancellationToken)
    {
        return Ok(await _complaintService.GetAllAsync(status, cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<Complaint>> CreateComplaint([FromBody] CreateComplaintRequest request, CancellationToken cancellationToken)
    {
        var complaint = await _complaintService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetComplaints), new { status = complaint.Status }, complaint);
    }

    [HttpPatch("{complaintId:int}/status")]
    public async Task<IActionResult> UpdateStatus(int complaintId, [FromBody] UpdateComplaintStatusRequest request, CancellationToken cancellationToken)
    {
        var updated = await _complaintService.UpdateStatusAsync(complaintId, request, cancellationToken);
        return updated ? NoContent() : NotFound();
    }
}
