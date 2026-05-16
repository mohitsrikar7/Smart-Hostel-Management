using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Students;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/students")]
public sealed class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<Student>>> GetStudents(CancellationToken cancellationToken)
    {
        return Ok(await _studentService.GetAllAsync(cancellationToken));
    }

    [HttpGet("{studentId:int}")]
    public async Task<ActionResult<Student>> GetStudent(int studentId, CancellationToken cancellationToken)
    {
        var student = await _studentService.GetByIdAsync(studentId, cancellationToken);
        return student is null ? NotFound() : Ok(student);
    }

    [HttpPost]
    public async Task<ActionResult<Student>> CreateStudent([FromBody] CreateStudentRequest request, CancellationToken cancellationToken)
    {
        var student = await _studentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetStudent), new { studentId = student.StudentId }, student);
    }

    [HttpPatch("{studentId:int}/status")]
    public async Task<IActionResult> UpdateStatus(int studentId, [FromBody] UpdateStudentStatusRequest request, CancellationToken cancellationToken)
    {
        var updated = await _studentService.UpdateStatusAsync(studentId, request.AccountStatus, cancellationToken);
        return updated ? NoContent() : NotFound();
    }

    [HttpDelete("{studentId:int}")]
    public async Task<IActionResult> DeleteStudent(int studentId, CancellationToken cancellationToken)
    {
        var deleted = await _studentService.DeleteAsync(studentId, cancellationToken);
        return deleted ? NoContent() : NotFound();
    }
}
