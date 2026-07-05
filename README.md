# TrackX Route and Vehicle Management System

Full-stack route and fleet management system built with Angular, ASP.NET Core Web API, Entity Framework Core, JWT authentication, and MySQL.

## Project Structure

- `backend/TrackX.Api` - ASP.NET Core Web API with JWT auth, EF Core, MySQL, CRUD modules, dashboard APIs, and route deviation detection.
- `frontend` - Angular standalone app with routing, reactive forms, JWT interceptor, guards, dashboard, route, vehicle, assignment, and tracking screens.

## Prerequisites

- .NET SDK 10 or update `backend/TrackX.Api/TrackX.Api.csproj` package versions for .NET 8
- Node.js LTS 20/22 recommended for Angular
- MySQL 8+
- Angular CLI

## Database

Option A: start MySQL with Docker:

```bash
docker compose up -d
```

Option B: create a MySQL database manually:

```sql
CREATE DATABASE trackx_route;
```

Update `backend/TrackX.Api/appsettings.json`:

```json
"DefaultConnection": "server=localhost;port=3306;database=trackx_route;user=root;password=your_password"
```

Then start the backend:

```bash
cd backend/TrackX.Api
dotnet run
```

The API runs at `https://localhost:5001` and `http://localhost:5000` using the included launch profile.

Development seeding is enabled in `backend/TrackX.Api/appsettings.Development.json`. The API creates the database schema with EF Core `EnsureCreated` and inserts sample data on first startup.

Seed login:

- Admin: `admin@trackx.com` / `Admin@12345`
- User: `operator@trackx.com` / `User@12345`

If you prefer manual SQL setup, run `database/schema.sql` in MySQL.

## Frontend

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

The frontend uses `frontend/proxy.conf.json`, so `/api` requests are forwarded to `http://localhost:5000`.

Helper scripts:

```bash
./scripts/run-api.sh
./scripts/run-frontend.sh
```

## API Requests

Open `backend/TrackX.Api/TrackX.Api.http` in VS Code or JetBrains Rider to test login, dashboard, routes, vehicles, assignments, and GPS updates.

## Included Modules

- Email/password signup and login with BCrypt password hashing
- JWT authentication and role-based authorization
- Admin dashboard cards, latest notifications, and recent GPS activity
- Route management with coordinate JSON storage and tolerance distance
- Vehicle management
- Vehicle route assignment
- Live vehicle location update endpoint
- Route deviation alerts using nearest route coordinate and Haversine distance

## GPS Update Payload

```http
POST /api/vehicle-location/update
Authorization: Bearer <jwt>
Content-Type: application/json
```

```json
{
  "vehicleId": 1,
  "latitude": 28.6139,
  "longitude": 77.209,
  "speed": 42,
  "ignitionStatus": true,
  "gpsTime": "2026-07-01T10:00:00Z"
}
```

The backend stores the location history, finds the active route assignment, calculates the nearest route coordinate distance, and creates a single active alert while the vehicle remains outside the allowed deviation.

## Verified

These checks pass in this workspace:

```bash
dotnet build backend/TrackX.Api/TrackX.Api.csproj --no-restore
cd frontend
./node_modules/.bin/tsc -p tsconfig.app.json --noEmit
./node_modules/.bin/ngc -p tsconfig.app.json
```

`npm run build` cannot complete with local Node `v25.8.2`; Angular reports that this odd-numbered Node version is unsupported and the process exits with code `134`. Use Node 20 or 22 LTS for the production Angular build.
