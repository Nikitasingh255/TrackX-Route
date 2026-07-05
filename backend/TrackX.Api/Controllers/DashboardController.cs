using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TrackX.Api.Data;
using TrackX.Api.Models;

namespace TrackX.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class DashboardController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var latestNotifications = await db.Alerts
            .Include(x => x.Vehicle)
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .Select(x => new { x.Id, x.Message, x.DeviationMeters, x.Status, x.CreatedAt, x.Vehicle.VehicleNumber })
            .ToListAsync();

        var recentActivity = await db.LocationHistory
            .Include(x => x.Vehicle)
            .OrderByDescending(x => x.GpsTime)
            .Take(8)
            .Select(x => new { x.Vehicle.VehicleNumber, x.Latitude, x.Longitude, x.Speed, x.IgnitionStatus, x.GpsTime })
            .ToListAsync();

        return Ok(new
        {
            totalVehicles = await db.Vehicles.CountAsync(),
            totalRoutes = await db.Routes.CountAsync(),
            assignedVehicles = await db.Assignments.Where(x => x.Status == AssignmentStatus.Active).Select(x => x.VehicleId).Distinct().CountAsync(),
            activeRouteAlerts = await db.Alerts.CountAsync(x => x.Status == AlertStatus.Active),
            latestNotifications,
            recentActivity
        });
    }
}
