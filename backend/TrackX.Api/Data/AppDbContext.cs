using Microsoft.EntityFrameworkCore;
using TrackX.Api.Models;

namespace TrackX.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<RoutePlan> Routes => Set<RoutePlan>();
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();
    public DbSet<VehicleRouteAssignment> Assignments => Set<VehicleRouteAssignment>();
    public DbSet<VehicleLocationHistory> LocationHistory => Set<VehicleLocationHistory>();
    public DbSet<RouteAlert> Alerts => Set<RouteAlert>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>().ToTable("users");
        modelBuilder.Entity<RoutePlan>().ToTable("routes");
        modelBuilder.Entity<Vehicle>().ToTable("vehicles");
        modelBuilder.Entity<VehicleRouteAssignment>().ToTable("assignments");
        modelBuilder.Entity<VehicleLocationHistory>().ToTable("locationhistory");
        modelBuilder.Entity<RouteAlert>().ToTable("alerts");

        modelBuilder.Entity<AppUser>().HasIndex(x => x.Email).IsUnique();
        modelBuilder.Entity<Vehicle>().HasIndex(x => x.VehicleNumber).IsUnique();
        modelBuilder.Entity<Vehicle>().HasIndex(x => x.ImeiNumber).IsUnique();

        modelBuilder.Entity<RoutePlan>().Property(x => x.CoordinatesJson).HasColumnType("json");
        modelBuilder.Entity<RoutePlan>().Property(x => x.WaypointsJson).HasColumnType("json");
        modelBuilder.Entity<AppUser>().Property(x => x.Role).HasConversion<string>();
        modelBuilder.Entity<Vehicle>().Property(x => x.Status).HasConversion<string>();
        modelBuilder.Entity<VehicleRouteAssignment>().Property(x => x.Status).HasConversion<string>();
        modelBuilder.Entity<RouteAlert>().Property(x => x.Status).HasConversion<string>();
    }
}
