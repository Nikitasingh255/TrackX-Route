namespace TrackX.Api.Models;

public enum VehicleStatus { Active, Inactive, Maintenance }

public class Vehicle
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string ImeiNumber { get; set; } = string.Empty;
    public string DriverName { get; set; } = string.Empty;
    public string DriverMobile { get; set; } = string.Empty;
    public string VehicleType { get; set; } = string.Empty;
    public VehicleStatus Status { get; set; } = VehicleStatus.Active;
}
