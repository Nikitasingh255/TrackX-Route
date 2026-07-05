using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TrackX.Api.Data;
using TrackX.Api.DTOs;
using TrackX.Api.Models;

namespace TrackX.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/routes")]
public class RoutesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<RoutePlanDto>>> Get([FromQuery] string? search)
    {
        var query = db.Routes.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(x => x.RouteName.Contains(search) || x.Source.Contains(search) || x.Destination.Contains(search));
        }

        return Ok(await query.OrderBy(x => x.RouteName).Select(ToDto()).ToListAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RoutePlanDto>> GetById(int id)
    {
        var route = await db.Routes.FindAsync(id);
        return route is null ? NotFound() : Ok(ToDto(route));
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<RoutePlanDto>> Create(UpsertRoutePlanRequest request)
    {
        var route = new RoutePlan
        {
            RouteName = request.RouteName,
            Source = request.Source,
            Destination = request.Destination,
            StartLatitude = request.StartLatitude,
            StartLongitude = request.StartLongitude,
            EndLatitude = request.EndLatitude,
            EndLongitude = request.EndLongitude,
            WaypointsJson = request.WaypointsJson,
            CoordinatesJson = request.CoordinatesJson,
            DistanceKm = request.DistanceKm,
            AllowedToleranceMeters = request.AllowedToleranceMeters
        };
        db.Routes.Add(route);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = route.Id }, ToDto(route));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpsertRoutePlanRequest request)
    {
        var route = await db.Routes.FindAsync(id);
        if (route is null) return NotFound();

        route.RouteName = request.RouteName;
        route.Source = request.Source;
        route.Destination = request.Destination;
        route.StartLatitude = request.StartLatitude;
        route.StartLongitude = request.StartLongitude;
        route.EndLatitude = request.EndLatitude;
        route.EndLongitude = request.EndLongitude;
        route.WaypointsJson = request.WaypointsJson;
        route.CoordinatesJson = request.CoordinatesJson;
        route.DistanceKm = request.DistanceKm;
        route.AllowedToleranceMeters = request.AllowedToleranceMeters;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var route = await db.Routes.FindAsync(id);
        if (route is null) return NotFound();
        db.Routes.Remove(route);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static System.Linq.Expressions.Expression<Func<RoutePlan, RoutePlanDto>> ToDto() =>
        x => new RoutePlanDto(x.Id, x.RouteName, x.Source, x.Destination, x.StartLatitude, x.StartLongitude, x.EndLatitude, x.EndLongitude, x.WaypointsJson, x.CoordinatesJson, x.DistanceKm, x.AllowedToleranceMeters);

    private static RoutePlanDto ToDto(RoutePlan x) =>
        new(x.Id, x.RouteName, x.Source, x.Destination, x.StartLatitude, x.StartLongitude, x.EndLatitude, x.EndLongitude, x.WaypointsJson, x.CoordinatesJson, x.DistanceKm, x.AllowedToleranceMeters);
}
