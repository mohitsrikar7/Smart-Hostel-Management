using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Common;
using SmartHostel.Api.Contracts.Complaints;
using SmartHostel.Api.Infrastructure.Repositories;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/complaints")]
[Authorize]
public sealed class ComplaintsController : ControllerBase
{
    private readonly IComplaintRepository _complaintRepository;

    public ComplaintsController(IComplaintRepository complaintRepository)
    {
        _complaintRepository = complaintRepository;
    }

    /// <summary>Get paginated list of complaints (optionally filtered by status).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<Complaint>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<Complaint>>> GetComplaints(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? status = null,
        CancellationToken cancellationToken = default)
    {
        if (status is not null)
        {
            var filtered = await _complaintRepository.GetByStatusAsync(status, cancellationToken);
            return Ok(filtered);
        }

        var result = await _complaintRepository.GetPagedAsync(page, pageSize, cancellationToken);
        return Ok(result);
    }

    /// <summary>Get a single complaint by ID.</summary>
    [HttpGet("{complaintId:int}")]
    [ProducesResponseType(typeof(Complaint), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Complaint>> GetComplaint(int complaintId, CancellationToken cancellationToken)
    {
        var complaint = await _complaintRepository.GetByIdAsync(complaintId, cancellationToken);
        return complaint is null ? NotFound() : Ok(complaint);
    }

    /// <summary>Get all complaints submitted by a specific student.</summary>
    [HttpGet("by-student/{studentId:int}")]
    [ProducesResponseType(typeof(IReadOnlyList<Complaint>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<Complaint>>> GetByStudent(int studentId, CancellationToken cancellationToken)
    {
        var complaints = await _complaintRepository.GetByStudentAsync(studentId, cancellationToken);
        return Ok(complaints);
    }

    /// <summary>Submit a new complaint.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(Complaint), StatusCodes.Status201Created)]
    public async Task<ActionResult<Complaint>> CreateComplaint(
        [FromBody] CreateComplaintRequest request, CancellationToken cancellationToken)
    {
        var complaint = new Complaint
        {
            ComplaintCode = $"CMP-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}",
            StudentId     = request.StudentId,
            Title         = request.Title,
            Category      = request.Category,
            Description   = request.Description,
            Priority      = request.Priority,
            Status        = "Open",
            CreatedAt     = DateTime.UtcNow
        };

        var id = await _complaintRepository.CreateAsync(complaint, cancellationToken);
        var created = await _complaintRepository.GetByIdAsync(id, cancellationToken);
        return CreatedAtAction(nameof(GetComplaint), new { complaintId = id }, created);
    }

    /// <summary>Update complaint status and resolution notes.</summary>
    [HttpPatch("{complaintId:int}/status")]
    [Authorize(Roles = "Admin,SuperAdmin,Warden")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateStatus(
        int complaintId,
        [FromBody] UpdateComplaintStatusRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _complaintRepository.UpdateStatusAsync(
            complaintId, request.Status, request.ResolutionNotes, request.AdminId, cancellationToken);
        return updated ? NoContent() : NotFound();
    }

    /// <summary>Delete a complaint record.</summary>
    [HttpDelete("{complaintId:int}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteComplaint(int complaintId, CancellationToken cancellationToken)
    {
        var deleted = await _complaintRepository.DeleteAsync(complaintId, cancellationToken);
        return deleted ? NoContent() : NotFound();
    }
}
