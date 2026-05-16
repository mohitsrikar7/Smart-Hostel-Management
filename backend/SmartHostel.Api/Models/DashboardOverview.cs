namespace SmartHostel.Api.Models;

public sealed class DashboardOverview
{
    public long TotalStudents { get; init; }
    public long AvailableRooms { get; init; }
    public long OccupiedRooms { get; init; }
    public long PendingComplaints { get; init; }
    public long StudentsWithDues { get; init; }
}
