using Microsoft.EntityFrameworkCore;
using TrackX.Api.Models;

namespace TrackX.Api.Data;

public static class DbSeeder
{
    public static async Task InitializeAsync(IServiceProvider services, IConfiguration configuration)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await db.Database.EnsureCreatedAsync();
        await EnsureRouteColumnsAsync(db);

        var seedEnabled = configuration.GetValue("Seed:Enabled", true);
        if (!seedEnabled)
        {
            return;
        }

        var adminEmail = configuration["Seed:AdminEmail"] ?? "admin@trackx.com";
        var adminPassword = configuration["Seed:AdminPassword"] ?? "Admin@12345";

        if (!await db.Users.AnyAsync(x => x.Email == adminEmail))
        {
            db.Users.Add(new AppUser
            {
                Name = "TrackX Admin",
                Email = adminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
                Role = UserRole.Admin
            });
        }

        if (!await db.Users.AnyAsync(x => x.Email == "operator@trackx.com"))
        {
            db.Users.Add(new AppUser
            {
                Name = "Fleet Operator",
                Email = "operator@trackx.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("User@12345"),
                Role = UserRole.User
            });
        }

        var delhiNoidaRoute = new RoutePlan
        {
            RouteName = "Delhi to Noida",
            Source = "Delhi",
            Destination = "Noida",
            StartLatitude = 28.6139,
            StartLongitude = 77.2090,
            EndLatitude = 28.5355,
            EndLongitude = 77.3910,
            DistanceKm = 24,
            AllowedToleranceMeters = 100,
            WaypointsJson = """
            [
              { "latitude": 28.5840, "longitude": 77.3150 }
            ]
            """,
            CoordinatesJson = """
            [
              { "latitude": 28.6139, "longitude": 77.2090 },
              { "latitude": 28.5840, "longitude": 77.3150 },
              { "latitude": 28.5355, "longitude": 77.3910 }
            ]
            """
        };

        var officeWarehouseRoute = new RoutePlan
        {
            RouteName = "Office to Warehouse",
            Source = "Office",
            Destination = "Warehouse",
            StartLatitude = 28.4595,
            StartLongitude = 77.0266,
            EndLatitude = 28.5001,
            EndLongitude = 77.0833,
            DistanceKm = 12.5,
            AllowedToleranceMeters = 120,
            WaypointsJson = """
            [
              { "latitude": 28.4744, "longitude": 77.0507 }
            ]
            """,
            CoordinatesJson = """
            [
              { "latitude": 28.4595, "longitude": 77.0266 },
              { "latitude": 28.4744, "longitude": 77.0507 },
              { "latitude": 28.5001, "longitude": 77.0833 }
            ]
            """
        };

        var vehicle = new Vehicle
        {
            VehicleNumber = "DL01AB1234",
            ImeiNumber = "865123456789012",
            DriverName = "Rajesh Kumar",
            DriverMobile = "9876543210",
            VehicleType = "Truck",
            Status = VehicleStatus.Active
        };

        if (!await db.Routes.AnyAsync(x => x.RouteName == delhiNoidaRoute.RouteName))
        {
            db.Routes.Add(delhiNoidaRoute);
        }

        if (!await db.Routes.AnyAsync(x => x.RouteName == officeWarehouseRoute.RouteName))
        {
            db.Routes.Add(officeWarehouseRoute);
        }

        if (!await db.Vehicles.AnyAsync(x => x.VehicleNumber == vehicle.VehicleNumber))
        {
            db.Vehicles.Add(vehicle);
        }

        await db.SaveChangesAsync();

        var savedVehicle = await db.Vehicles.SingleAsync(x => x.VehicleNumber == vehicle.VehicleNumber);
        var savedRoute = await db.Routes.SingleAsync(x => x.RouteName == delhiNoidaRoute.RouteName);

        if (!await db.Assignments.AnyAsync(x => x.VehicleId == savedVehicle.Id && x.RoutePlanId == savedRoute.Id && x.Status == AssignmentStatus.Active))
        {
            db.Assignments.Add(new VehicleRouteAssignment
            {
                VehicleId = savedVehicle.Id,
                RoutePlanId = savedRoute.Id,
                StartDate = DateTime.UtcNow.AddDays(-1),
                EndDate = DateTime.UtcNow.AddDays(7),
                AllowedDeviationMeters = 100,
                Status = AssignmentStatus.Active
            });
        }

        if (!await db.LocationHistory.AnyAsync(x => x.VehicleId == savedVehicle.Id))
        {
            db.LocationHistory.Add(new VehicleLocationHistory
            {
                VehicleId = savedVehicle.Id,
                Latitude = 28.6139,
                Longitude = 77.2090,
                Speed = 42,
                IgnitionStatus = true,
                GpsTime = DateTime.UtcNow
            });
        }

        await db.SaveChangesAsync();
    }

    private static async Task EnsureRouteColumnsAsync(AppDbContext db)
    {
        if (!await RouteColumnExistsAsync(db, "StartLatitude"))
        {
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE `routes` ADD COLUMN `StartLatitude` DOUBLE NOT NULL DEFAULT 0");
        }

        if (!await RouteColumnExistsAsync(db, "StartLongitude"))
        {
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE `routes` ADD COLUMN `StartLongitude` DOUBLE NOT NULL DEFAULT 0");
        }

        if (!await RouteColumnExistsAsync(db, "EndLatitude"))
        {
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE `routes` ADD COLUMN `EndLatitude` DOUBLE NOT NULL DEFAULT 0");
        }

        if (!await RouteColumnExistsAsync(db, "EndLongitude"))
        {
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE `routes` ADD COLUMN `EndLongitude` DOUBLE NOT NULL DEFAULT 0");
        }

        if (!await RouteColumnExistsAsync(db, "WaypointsJson"))
        {
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE `routes` ADD COLUMN `WaypointsJson` JSON NULL");
        }

        await db.Database.ExecuteSqlRawAsync("UPDATE `routes` SET `WaypointsJson` = '[]' WHERE `WaypointsJson` IS NULL");
    }

    private static async Task<bool> RouteColumnExistsAsync(AppDbContext db, string columnName)
    {
        var connection = db.Database.GetDbConnection();
        var shouldClose = connection.State != System.Data.ConnectionState.Open;

        if (shouldClose)
        {
            await connection.OpenAsync();
        }

        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT COUNT(*)
            FROM information_schema.columns
            WHERE table_schema = DATABASE()
              AND table_name = 'routes'
              AND column_name = @columnName
            """;

        var parameter = command.CreateParameter();
        parameter.ParameterName = "@columnName";
        parameter.Value = columnName;
        command.Parameters.Add(parameter);

        var result = Convert.ToInt32(await command.ExecuteScalarAsync());

        if (shouldClose)
        {
            await connection.CloseAsync();
        }

        return result > 0;
    }
}
