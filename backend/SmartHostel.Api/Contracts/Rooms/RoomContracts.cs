using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Rooms;

public sealed class AllocateRoomRequest
{
    [Required]
    public int StudentId { get; init; }

    [Required]
    public int RoomId { get; init; }

    [Required]
    public DateTime AllocationDate { get; init; }
}
