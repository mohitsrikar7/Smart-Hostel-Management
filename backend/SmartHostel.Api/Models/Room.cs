namespace SmartHostel.Api.Models;

public sealed class Room
{
    public int RoomId { get; init; }
    public string RoomNumber { get; init; } = string.Empty;
    public string BlockName { get; init; } = string.Empty;
    public string RoomType { get; init; } = string.Empty;
    public int FloorNo { get; init; }
    public int Capacity { get; init; }
    public int CurrentOccupancy { get; init; }
    public decimal MonthlyFee { get; init; }
    public int? WardenId { get; init; }
}
