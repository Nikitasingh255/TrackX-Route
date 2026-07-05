namespace TrackX.Api.Models;

public class VehicleLocationHistory
{
    public long Id { get; set; }
    public int VehicleId { get; set; }
    public Vehicle Vehicle { get; set; } = default!;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double Speed { get; set; }
    public bool IgnitionStatus { get; set; }
    public DateTime GpsTime { get; set; }
    public DateTime ReceivedAt { get; set; } = DateTime.UtcNow;
}
