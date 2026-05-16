using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Common;
using SmartHostel.Api.Infrastructure.Repositories;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Controllers.V1;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/rooms")]
[Authorize]
public sealed class RoomsController : ControllerBase
{
    private readonly IRoomRepository _roomRepository;

    public RoomsController(IRoomRepository roomRepository)
    {
        _roomRepository = roomRepository;
    }

    /// <summary>Get paginated list of all rooms.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<Room>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<Room>>> GetRooms(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? block = null,
        CancellationToken cancellationToken = default)
    {
        if (block is not null)
        {
            var byBlock = await _roomRepository.GetByBlockAsync(block, cancellationToken);
            return Ok(byBlock);
        }

        var result = await _roomRepository.GetPagedAsync(page, pageSize, cancellationToken);
        return Ok(result);
    }

    /// <summary>Get available rooms (have free beds).</summary>
    [HttpGet("available")]
    [ProducesResponseType(typeof(IReadOnlyList<Room>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<Room>>> GetAvailableRooms(CancellationToken cancellationToken)
    {
        var rooms = await _roomRepository.GetAvailableRoomsAsync(cancellationToken);
        return Ok(rooms);
    }

    /// <summary>Get a single room by ID.</summary>
    [HttpGet("{roomId:int}")]
    [ProducesResponseType(typeof(Room), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Room>> GetRoom(int roomId, CancellationToken cancellationToken)
    {
        var room = await _roomRepository.GetByIdAsync(roomId, cancellationToken);
        return room is null ? NotFound() : Ok(room);
    }

    /// <summary>Allocate a student to a room.</summary>
    [HttpPost("{roomId:int}/allocate/{studentId:int}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AllocateStudent(
        int roomId, int studentId, CancellationToken cancellationToken)
    {
        var room = await _roomRepository.GetByIdAsync(roomId, cancellationToken);
        if (room is null) return NotFound(new { message = "Room not found." });
        if (room.CurrentOccupancy >= room.Capacity)
            return BadRequest(new { message = "Room is at full capacity." });

        var allocated = await _roomRepository.AllocateStudentAsync(roomId, studentId, cancellationToken);
        return allocated ? NoContent() : BadRequest(new { message = "Allocation failed." });
    }

    /// <summary>Deallocate (vacate) a student from their current room.</summary>
    [HttpDelete("deallocate/{studentId:int}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeallocateStudent(int studentId, CancellationToken cancellationToken)
    {
        var deallocated = await _roomRepository.DeallocateStudentAsync(studentId, cancellationToken);
        return deallocated ? NoContent() : NotFound();
    }
}
