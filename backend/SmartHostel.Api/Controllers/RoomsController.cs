using Microsoft.AspNetCore.Mvc;
using SmartHostel.Api.Contracts.Rooms;
using SmartHostel.Api.Models;
using SmartHostel.Api.Services;

namespace SmartHostel.Api.Controllers;

[ApiController]
[Route("api/rooms")]
public sealed class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;

    public RoomsController(IRoomService roomService)
    {
        _roomService = roomService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<Room>>> GetRooms(CancellationToken cancellationToken)
    {
        return Ok(await _roomService.GetAllAsync(cancellationToken));
    }

    [HttpGet("available")]
    public async Task<ActionResult<IReadOnlyList<Room>>> GetAvailableRooms(CancellationToken cancellationToken)
    {
        return Ok(await _roomService.GetAvailableAsync(cancellationToken));
    }

    [HttpPost("allocate")]
    public async Task<ActionResult<RoomAllocationResult>> AllocateRoom([FromBody] AllocateRoomRequest request, CancellationToken cancellationToken)
    {
        return Ok(await _roomService.AllocateAsync(request, cancellationToken));
    }
}
