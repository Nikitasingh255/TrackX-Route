namespace TrackX.Api.Models;

public class RoutePlan
{
    public int Id { get; set; }
    public string RouteName { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public double StartLatitude { get; set; }
    public double StartLongitude { get; set; }
    public double EndLatitude { get; set; }
    public double EndLongitude { get; set; }
    public string WaypointsJson { get; set; } = "[]";
    public string CoordinatesJson { get; set; } = "[]";
    public double DistanceKm { get; set; }
    public double AllowedToleranceMeters { get; set; } = 100;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
