namespace SmartHostel.Api.Models;

public sealed class RoomAllocationResult
{
    public int StudentId { get; init; }
    public int RoomId { get; init; }
    public string RoomNumber { get; init; } = string.Empty;
    public string BlockName { get; init; } = string.Empty;
    public int Capacity { get; init; }
    public int CurrentOccupancy { get; init; }
}
