using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TrackX.Api.Data;
using TrackX.Api.DTOs;
using TrackX.Api.Models;

namespace TrackX.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/assignments")]
public class AssignmentsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AssignmentDto>>> Get()
    {
        return Ok(await db.Assignments
            .Include(x => x.Vehicle)
            .Include(x => x.RoutePlan)
            .OrderByDescending(x => x.StartDate)
            .Select(x => new AssignmentDto(x.Id, x.VehicleId, x.Vehicle.VehicleNumber, x.RoutePlanId, x.RoutePlan.RouteName, x.StartDate, x.EndDate, x.AllowedDeviationMeters, x.Status))
            .ToListAsync());
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<AssignmentDto>> Create(UpsertAssignmentRequest request)
    {
        var assignment = new VehicleRouteAssignment
        {
            VehicleId = request.VehicleId,
            RoutePlanId = request.RoutePlanId,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            AllowedDeviationMeters = request.AllowedDeviationMeters,
            Status = request.Status
        };
        db.Assignments.Add(assignment);
        await db.SaveChangesAsync();
        return Ok(new { assignment.Id });
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpsertAssignmentRequest request)
    {
        var assignment = await db.Assignments.FindAsync(id);
        if (assignment is null) return NotFound();

        assignment.VehicleId = request.VehicleId;
        assignment.RoutePlanId = request.RoutePlanId;
        assignment.StartDate = request.StartDate;
        assignment.EndDate = request.EndDate;
        assignment.AllowedDeviationMeters = request.AllowedDeviationMeters;
        assignment.Status = request.Status;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var assignment = await db.Assignments.FindAsync(id);
        if (assignment is null) return NotFound();
        db.Assignments.Remove(assignment);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
