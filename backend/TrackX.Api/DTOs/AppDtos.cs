using System.ComponentModel.DataAnnotations;
using TrackX.Api.Models;

namespace TrackX.Api.DTOs;

public record RoutePlanDto(
    int Id,
    string RouteName,
    string Source,
    string Destination,
    double StartLatitude,
    double StartLongitude,
    double EndLatitude,
    double EndLongitude,
    string WaypointsJson,
    string CoordinatesJson,
    double DistanceKm,
    double AllowedToleranceMeters);

public record UpsertRoutePlanRequest(
    [Required] string RouteName,
    [Required] string Source,
    [Required] string Destination,
    double StartLatitude,
    double StartLongitude,
    double EndLatitude,
    double EndLongitude,
    string WaypointsJson,
    [Required] string CoordinatesJson,
    double DistanceKm,
    double AllowedToleranceMeters);

public record VehicleDto(int Id, string VehicleNumber, string ImeiNumber, string DriverName, string DriverMobile, string VehicleType, VehicleStatus Status);
public record UpsertVehicleRequest([Required] string VehicleNumber, [Required] string ImeiNumber, [Required] string DriverName, [Required] string DriverMobile, [Required] string VehicleType, VehicleStatus Status);

public record AssignmentDto(int Id, int VehicleId, string VehicleNumber, int RoutePlanId, string RouteName, DateTime StartDate, DateTime EndDate, double AllowedDeviationMeters, AssignmentStatus Status);
public record UpsertAssignmentRequest(int VehicleId, int RoutePlanId, DateTime StartDate, DateTime EndDate, double AllowedDeviationMeters, AssignmentStatus Status);

public record VehicleLocationUpdateRequest(int VehicleId, double Latitude, double Longitude, double Speed, bool IgnitionStatus, DateTime GpsTime);
