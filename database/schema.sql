CREATE DATABASE IF NOT EXISTS trackx_route;
USE trackx_route;

CREATE TABLE IF NOT EXISTS users (
  Id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  Name LONGTEXT NOT NULL,
  Email VARCHAR(255) NOT NULL,
  PasswordHash LONGTEXT NOT NULL,
  Role LONGTEXT NOT NULL,
  CreatedAt DATETIME(6) NOT NULL,
  UNIQUE KEY IX_Users_Email (Email)
);

CREATE TABLE IF NOT EXISTS routes (
  Id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  RouteName LONGTEXT NOT NULL,
  Source LONGTEXT NOT NULL,
  Destination LONGTEXT NOT NULL,
  StartLatitude DOUBLE NOT NULL DEFAULT 0,
  StartLongitude DOUBLE NOT NULL DEFAULT 0,
  EndLatitude DOUBLE NOT NULL DEFAULT 0,
  EndLongitude DOUBLE NOT NULL DEFAULT 0,
  WaypointsJson JSON NULL,
  CoordinatesJson JSON NOT NULL,
  DistanceKm DOUBLE NOT NULL,
  AllowedToleranceMeters DOUBLE NOT NULL,
  CreatedAt DATETIME(6) NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicles (
  Id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  VehicleNumber VARCHAR(255) NOT NULL,
  ImeiNumber VARCHAR(255) NOT NULL,
  DriverName LONGTEXT NOT NULL,
  DriverMobile LONGTEXT NOT NULL,
  VehicleType LONGTEXT NOT NULL,
  Status LONGTEXT NOT NULL,
  UNIQUE KEY IX_Vehicles_VehicleNumber (VehicleNumber),
  UNIQUE KEY IX_Vehicles_ImeiNumber (ImeiNumber)
);

CREATE TABLE IF NOT EXISTS assignments (
  Id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  VehicleId INT NOT NULL,
  RoutePlanId INT NOT NULL,
  StartDate DATETIME(6) NOT NULL,
  EndDate DATETIME(6) NOT NULL,
  AllowedDeviationMeters DOUBLE NOT NULL,
  Status LONGTEXT NOT NULL,
  INDEX IX_Assignments_VehicleId (VehicleId),
  INDEX IX_Assignments_RoutePlanId (RoutePlanId),
  CONSTRAINT FK_Assignments_Vehicles_VehicleId FOREIGN KEY (VehicleId) REFERENCES vehicles (Id) ON DELETE CASCADE,
  CONSTRAINT FK_Assignments_Routes_RoutePlanId FOREIGN KEY (RoutePlanId) REFERENCES routes (Id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS locationhistory (
  Id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  VehicleId INT NOT NULL,
  Latitude DOUBLE NOT NULL,
  Longitude DOUBLE NOT NULL,
  Speed DOUBLE NOT NULL,
  IgnitionStatus TINYINT(1) NOT NULL,
  GpsTime DATETIME(6) NOT NULL,
  ReceivedAt DATETIME(6) NOT NULL,
  INDEX IX_LocationHistory_VehicleId (VehicleId),
  CONSTRAINT FK_LocationHistory_Vehicles_VehicleId FOREIGN KEY (VehicleId) REFERENCES vehicles (Id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS alerts (
  Id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  VehicleId INT NOT NULL,
  VehicleRouteAssignmentId INT NOT NULL,
  Message LONGTEXT NOT NULL,
  DeviationMeters DOUBLE NOT NULL,
  Status LONGTEXT NOT NULL,
  CreatedAt DATETIME(6) NOT NULL,
  ResolvedAt DATETIME(6) NULL,
  INDEX IX_Alerts_VehicleId (VehicleId),
  INDEX IX_Alerts_VehicleRouteAssignmentId (VehicleRouteAssignmentId),
  CONSTRAINT FK_Alerts_Vehicles_VehicleId FOREIGN KEY (VehicleId) REFERENCES vehicles (Id) ON DELETE CASCADE,
  CONSTRAINT FK_Alerts_Assignments_VehicleRouteAssignmentId FOREIGN KEY (VehicleRouteAssignmentId) REFERENCES assignments (Id) ON DELETE CASCADE
);
