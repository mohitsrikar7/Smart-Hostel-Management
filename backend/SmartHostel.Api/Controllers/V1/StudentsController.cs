using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Common;
using SmartHostel.Api.Contracts.Students;
using SmartHostel.Api.Infrastructure.Repositories;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/students")]
[Authorize]
public sealed class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;
    private readonly IStudentRepository _studentRepository;

    public StudentsController(IStudentService studentService, IStudentRepository studentRepository)
    {
        _studentService    = studentService;
        _studentRepository = studentRepository;
    }

    /// <summary>Get a paginated list of all active students.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<Student>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<Student>>> GetStudents(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await _studentRepository.GetPagedAsync(page, pageSize, cancellationToken);
        return Ok(result);
    }

    /// <summary>Get a single student by their ID.</summary>
    [HttpGet("{studentId:int}")]
    [ProducesResponseType(typeof(Student), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Student>> GetStudent(int studentId, CancellationToken cancellationToken)
    {
        var student = await _studentRepository.GetByIdAsync(studentId, cancellationToken);
        return student is null ? NotFound() : Ok(student);
    }

    /// <summary>Get students filtered by block name.</summary>
    [HttpGet("by-block/{blockName}")]
    [ProducesResponseType(typeof(IReadOnlyList<Student>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<Student>>> GetByBlock(
        string blockName, CancellationToken cancellationToken)
    {
        var students = await _studentRepository.GetByBlockAsync(blockName, cancellationToken);
        return Ok(students);
    }

    /// <summary>Register a new student in the hostel system.</summary>
    [HttpPost]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(typeof(Student), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<Student>> CreateStudent(
        [FromBody] CreateStudentRequest request, CancellationToken cancellationToken)
    {
        var student = await _studentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetStudent), new { studentId = student.StudentId }, student);
    }

    /// <summary>Update a student's account status (active/pending/graduated).</summary>
    [HttpPatch("{studentId:int}/status")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateStatus(
        int studentId,
        [FromBody] UpdateStudentStatusRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _studentRepository.UpdateStatusAsync(studentId, request.AccountStatus, cancellationToken);
        return updated ? NoContent() : NotFound();
    }

    /// <summary>Update a student's fee status (Paid/Pending/Partial).</summary>
    [HttpPatch("{studentId:int}/fee-status")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateFeeStatus(
        int studentId,
        [FromBody] UpdateFeeStatusRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _studentRepository.UpdateFeeStatusAsync(studentId, request.FeeStatus, cancellationToken);
        return updated ? NoContent() : NotFound();
    }

    /// <summary>Delete a student record permanently.</summary>
    [HttpDelete("{studentId:int}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteStudent(int studentId, CancellationToken cancellationToken)
    {
        var deleted = await _studentRepository.DeleteAsync(studentId, cancellationToken);
        return deleted ? NoContent() : NotFound();
    }
}
