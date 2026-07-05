using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TrackX.Api.Data;
using TrackX.Api.DTOs;
using TrackX.Api.Models;
using TrackX.Api.Services;

namespace TrackX.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/vehicle-location")]
public class VehicleLocationController(AppDbContext db, RouteDeviationService deviationService) : ControllerBase
{
    [HttpPost("update")]
    public async Task<IActionResult> Update(VehicleLocationUpdateRequest request)
    {
        var vehicle = await db.Vehicles.FindAsync(request.VehicleId);
        if (vehicle is null) return NotFound("Vehicle not found.");

        var history = new VehicleLocationHistory
        {
            VehicleId = request.VehicleId,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            Speed = request.Speed,
            IgnitionStatus = request.IgnitionStatus,
            GpsTime = request.GpsTime
        };
        db.LocationHistory.Add(history);

        var now = request.GpsTime;
        var assignment = await db.Assignments
            .Include(x => x.RoutePlan)
            .Include(x => x.Vehicle)
            .Where(x => x.VehicleId == request.VehicleId
                && x.Status == AssignmentStatus.Active
                && x.StartDate <= now
                && x.EndDate >= now)
            .OrderByDescending(x => x.StartDate)
            .FirstOrDefaultAsync();

        object? alertResult = null;
        if (assignment is not null)
        {
            var distance = deviationService.GetNearestDistanceMeters(request.Latitude, request.Longitude, assignment.RoutePlan);
            var allowed = assignment.AllowedDeviationMeters > 0
                ? assignment.AllowedDeviationMeters
                : assignment.RoutePlan.AllowedToleranceMeters;

            var activeAlert = await db.Alerts.FirstOrDefaultAsync(x =>
                x.VehicleRouteAssignmentId == assignment.Id && x.Status == AlertStatus.Active);

            if (distance > allowed)
            {
                if (activeAlert is null)
                {
                    activeAlert = new RouteAlert
                    {
                        VehicleId = vehicle.Id,
                        VehicleRouteAssignmentId = assignment.Id,
                        DeviationMeters = Math.Round(distance, 2),
                        Message = $"Vehicle {vehicle.VehicleNumber} has deviated from {assignment.RoutePlan.RouteName} by {Math.Round(distance)} meters."
                    };
                    db.Alerts.Add(activeAlert);
                }

                alertResult = new { deviated = true, distanceMeters = Math.Round(distance, 2), activeAlert.Message };
            }
            else if (activeAlert is not null)
            {
                activeAlert.Status = AlertStatus.Resolved;
                activeAlert.ResolvedAt = DateTime.UtcNow;
                alertResult = new { deviated = false, distanceMeters = Math.Round(distance, 2), resolved = true };
            }
            else
            {
                alertResult = new { deviated = false, distanceMeters = Math.Round(distance, 2) };
            }
        }

        await db.SaveChangesAsync();
        return Ok(new { saved = true, alert = alertResult });
    }
}
