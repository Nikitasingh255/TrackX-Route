using System.Text.Json;
using TrackX.Api.Models;

namespace TrackX.Api.Services;

public record RouteCoordinate(double Latitude, double Longitude);

public class RouteDeviationService
{
    public double GetNearestDistanceMeters(double latitude, double longitude, RoutePlan route)
    {
        var coordinates = JsonSerializer.Deserialize<List<RouteCoordinate>>(route.CoordinatesJson, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        }) ?? [];

        if (coordinates.Count == 0)
        {
            return double.MaxValue;
        }

        return coordinates.Min(point => HaversineMeters(latitude, longitude, point.Latitude, point.Longitude));
    }

    private static double HaversineMeters(double lat1, double lon1, double lat2, double lon2)
    {
        const double earthRadiusMeters = 6371000;
        var dLat = ToRadians(lat2 - lat1);
        var dLon = ToRadians(lon2 - lon1);
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2)
            + Math.Cos(ToRadians(lat1)) * Math.Cos(ToRadians(lat2))
            * Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return earthRadiusMeters * c;
    }

    private static double ToRadians(double degrees) => degrees * Math.PI / 180;
}
