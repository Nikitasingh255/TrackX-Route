import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import { MapCoordinate, VehicleMarker } from './map.models';

@Injectable({ providedIn: 'root' })
export class LeafletMapService {
  readonly defaultCenter: L.LatLngExpression = [28.6139, 77.2090];
  readonly defaultZoom = 11;

  createTileLayer(): L.TileLayer {
    return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    });
  }

  toLatLng(coordinate: MapCoordinate): L.LatLng {
    return L.latLng(coordinate.latitude, coordinate.longitude);
  }

  toLatLngs(coordinates: MapCoordinate[]): L.LatLng[] {
    return coordinates.map(coordinate => this.toLatLng(coordinate));
  }

  waypointIcon(index: number): L.DivIcon {
    return L.divIcon({
      className: 'trackx-waypoint-icon',
      html: `<span>${index + 1}</span>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  }

  endpointIcon(label: string, color: string): L.DivIcon {
    return L.divIcon({
      className: 'trackx-waypoint-icon',
      html: `<span style="background:${color}">${label}</span>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  }

  vehicleIcon(vehicle: VehicleMarker): L.DivIcon {
    const color = vehicle.iconColor || '#0f87ff';
    return L.divIcon({
      className: 'trackx-vehicle-icon',
      html: `<span style="background:${color}"><i class="material-icons">local_shipping</i></span>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });
  }
}
