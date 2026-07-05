namespace TrackX.Api.Models;

public enum AssignmentStatus { Active, Completed, Cancelled }

public class VehicleRouteAssignment
{
    public int Id { get; set; }
    public int VehicleId { get; set; }
    public Vehicle Vehicle { get; set; } = default!;
    public int RoutePlanId { get; set; }
    public RoutePlan RoutePlan { get; set; } = default!;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public double AllowedDeviationMeters { get; set; } = 100;
    public AssignmentStatus Status { get; set; } = AssignmentStatus.Active;
}
