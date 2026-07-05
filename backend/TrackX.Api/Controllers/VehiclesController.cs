using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TrackX.Api.Data;
using TrackX.Api.DTOs;
using TrackX.Api.Models;

namespace TrackX.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/vehicles")]
public class VehiclesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<VehicleDto>>> Get([FromQuery] string? search)
    {
        var query = db.Vehicles.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(x => x.VehicleNumber.Contains(search) || x.DriverName.Contains(search) || x.ImeiNumber.Contains(search));
        }

        return Ok(await query.OrderBy(x => x.VehicleNumber).Select(x =>
            new VehicleDto(x.Id, x.VehicleNumber, x.ImeiNumber, x.DriverName, x.DriverMobile, x.VehicleType, x.Status)).ToListAsync());
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<VehicleDto>> Create(UpsertVehicleRequest request)
    {
        var vehicle = new Vehicle
        {
            VehicleNumber = request.VehicleNumber,
            ImeiNumber = request.ImeiNumber,
            DriverName = request.DriverName,
            DriverMobile = request.DriverMobile,
            VehicleType = request.VehicleType,
            Status = request.Status
        };
        db.Vehicles.Add(vehicle);
        await db.SaveChangesAsync();
        return Ok(new VehicleDto(vehicle.Id, vehicle.VehicleNumber, vehicle.ImeiNumber, vehicle.DriverName, vehicle.DriverMobile, vehicle.VehicleType, vehicle.Status));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpsertVehicleRequest request)
    {
        var vehicle = await db.Vehicles.FindAsync(id);
        if (vehicle is null) return NotFound();

        vehicle.VehicleNumber = request.VehicleNumber;
        vehicle.ImeiNumber = request.ImeiNumber;
        vehicle.DriverName = request.DriverName;
        vehicle.DriverMobile = request.DriverMobile;
        vehicle.VehicleType = request.VehicleType;
        vehicle.Status = request.Status;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var vehicle = await db.Vehicles.FindAsync(id);
        if (vehicle is null) return NotFound();
        db.Vehicles.Remove(vehicle);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
