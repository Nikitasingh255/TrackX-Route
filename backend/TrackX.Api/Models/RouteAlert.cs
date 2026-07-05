namespace TrackX.Api.Models;

public enum AlertStatus { Active, Resolved }

public class RouteAlert
{
    public long Id { get; set; }
    public int VehicleId { get; set; }
    public Vehicle Vehicle { get; set; } = default!;
    public int VehicleRouteAssignmentId { get; set; }
    public VehicleRouteAssignment VehicleRouteAssignment { get; set; } = default!;
    public string Message { get; set; } = string.Empty;
    public double DeviationMeters { get; set; }
    public AlertStatus Status { get; set; } = AlertStatus.Active;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }
}
