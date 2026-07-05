import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  inject
} from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-routing-machine';
import { LeafletMapService } from './leaflet-map.service';
import { MapCoordinate, MapMode, VehicleMarker } from './map.models';

type TrackxRoutingOptions = L.Routing.RoutingControlOptions & {
  createMarker?: () => null;
};

@Component({
  selector: 'app-map',
  standalone: true,
  template: `
    <div class="trackx-map-shell" [class.fullscreen]="fullscreen">
      <div #mapContainer class="trackx-map"></div>
      @if (mode === 'edit') {
        <div class="map-hint">Click to add waypoint · drag to move · double click marker to delete · route follows roads</div>
      }
      @if (showFollowButton) {
        <button type="button" class="follow-button" [class.active]="followVehicle" (click)="toggleFollow()">
          <span class="material-icons">my_location</span>
          Follow Vehicle
        </button>
      }
    </div>
  `,
  styles: [`
    .trackx-map-shell {
      position: relative;
      min-height: 360px;
      height: 100%;
      width: 100%;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: #eef1f4;
    }

    .trackx-map-shell.fullscreen {
      min-height: min(72vh, 720px);
    }

    .trackx-map {
      width: 100%;
      height: 100%;
      min-height: inherit;
    }

    .map-hint,
    .follow-button {
      position: absolute;
      z-index: 500;
      left: 12px;
      background: #fff;
      color: #07080a;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
    }

    .map-hint {
      bottom: 12px;
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 12px;
      font-weight: 600;
    }

    .follow-button {
      top: 12px;
    }

    .follow-button.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }

    @media (max-width: 760px) {
      .trackx-map-shell.fullscreen {
        min-height: 58vh;
      }

      .map-hint {
        right: 12px;
      }
    }
  `]
})
export class MapComponent implements AfterViewInit, OnChanges, OnDestroy {
  private readonly mapService = inject(LeafletMapService);
  private readonly zone = inject(NgZone);

  @ViewChild('mapContainer', { static: true }) private mapContainer!: ElementRef<HTMLDivElement>;

  @Input() coordinates: MapCoordinate[] = [];
  @Input() start?: MapCoordinate | null;
  @Input() end?: MapCoordinate | null;
  @Input() vehicles: VehicleMarker[] = [];
  @Input() mode: MapMode = 'view';
  @Input() fullscreen = false;
  @Input() fitToBounds = true;
  @Input() showFollowButton = false;
  @Input() followVehicle = false;

  @Output() coordinatesChange = new EventEmitter<MapCoordinate[]>();
  @Output() routeDistanceKmChange = new EventEmitter<number>();
  @Output() vehicleClick = new EventEmitter<VehicleMarker>();

  private map?: L.Map;
  private routingControl?: L.Routing.Control;
  private waypointMarkers: L.Marker[] = [];
  private endpointMarkers: L.Marker[] = [];
  private vehicleMarkers = new Map<string | number, L.Marker>();
  private vehiclePositions = new Map<string | number, L.LatLng>();
  private routeSignature = '';

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.map = L.map(this.mapContainer.nativeElement, {
        center: this.mapService.defaultCenter,
        zoom: this.mapService.defaultZoom,
        zoomControl: true,
        doubleClickZoom: false
      });
      this.mapService.createTileLayer().addTo(this.map);
      this.map.on('click', event => this.handleMapClick(event));
      setTimeout(() => this.map?.invalidateSize(), 0);
      this.renderAll();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) {
      return;
    }

    if (changes['coordinates'] || changes['start'] || changes['end'] || changes['vehicles'] || changes['mode']) {
      this.renderAll();
    }
  }

  ngOnDestroy(): void {
    if (this.routingControl) {
      this.routingControl.remove();
    }
    this.map?.remove();
  }

  toggleFollow(): void {
    this.followVehicle = !this.followVehicle;
    this.centerOnFirstVehicle();
  }

  private handleMapClick(event: L.LeafletMouseEvent): void {
    if (this.mode !== 'edit') {
      return;
    }

    const next = [...this.coordinates, { latitude: event.latlng.lat, longitude: event.latlng.lng }];
    this.zone.run(() => this.coordinatesChange.emit(next));
  }

  private renderAll(): void {
    this.renderRoute();
    this.renderWaypoints();
    this.renderVehicles();

    if (this.fitToBounds) {
      this.fitMapToContent();
    }
  }

  private renderRoute(): void {
    if (!this.map) return;

    const routeCoordinates = this.routeCoordinates();
    const nextSignature = this.routeSignatureFor(routeCoordinates);

    if (nextSignature === this.routeSignature) {
      return;
    }

    this.routeSignature = nextSignature;

    if (routeCoordinates.length < 2) {
      this.routingControl?.remove();
      this.routingControl = undefined;
      return;
    }

    const waypoints = this.mapService.toLatLngs(routeCoordinates);
    if (!this.routingControl) {
      const routingOptions: TrackxRoutingOptions = {
        waypoints,
        router: L.Routing.osrmv1({
          serviceUrl: 'https://router.project-osrm.org/route/v1',
          profile: 'driving'
        }),
        routeWhileDragging: false,
        addWaypoints: false,
        fitSelectedRoutes: this.fitToBounds,
        show: false,
        lineOptions: {
          styles: [{ color: '#0f87ff', weight: 5, opacity: 0.86 }],
          extendToWaypoints: true,
          missingRouteTolerance: 0
        },
        createMarker: () => null
      };

      this.routingControl = L.Routing.control(routingOptions).addTo(this.map);
      this.routingControl.on('routesfound', event => this.handleRoutesFound(event));
      return;
    }

    this.routingControl.setWaypoints(waypoints);
  }

  private renderWaypoints(): void {
    if (!this.map) return;

    this.waypointMarkers.forEach(marker => marker.remove());
    this.waypointMarkers = [];
    this.endpointMarkers.forEach(marker => marker.remove());
    this.endpointMarkers = [];

    if (this.start) {
      this.endpointMarkers.push(
        L.marker(this.mapService.toLatLng(this.start), { icon: this.mapService.endpointIcon('S', '#00a11b') })
          .addTo(this.map)
          .bindPopup('<strong>Source</strong>')
      );
    }

    if (this.end) {
      this.endpointMarkers.push(
        L.marker(this.mapService.toLatLng(this.end), { icon: this.mapService.endpointIcon('D', '#ec4e02') })
          .addTo(this.map)
          .bindPopup('<strong>Destination</strong>')
      );
    }

    this.coordinates.forEach((coordinate, index) => {
      const marker = L.marker(this.mapService.toLatLng(coordinate), {
        draggable: this.mode === 'edit',
        icon: this.mapService.waypointIcon(index)
      }).addTo(this.map!);

      marker.bindPopup(this.mode === 'edit'
        ? `<strong>Waypoint ${index + 1}</strong><br>Drag to move or double click to delete.`
        : `<strong>Waypoint ${index + 1}</strong>`);

      marker.on('dragend', () => {
        const position = marker.getLatLng();
        const next = this.coordinates.map((item, itemIndex) =>
          itemIndex === index ? { latitude: position.lat, longitude: position.lng } : item);
        this.zone.run(() => this.coordinatesChange.emit(next));
      });

      marker.on('dblclick', () => {
        if (this.mode !== 'edit') return;
        const next = this.coordinates.filter((_, itemIndex) => itemIndex !== index);
        this.zone.run(() => this.coordinatesChange.emit(next));
      });

      this.waypointMarkers.push(marker);
    });
  }

  private renderVehicles(): void {
    if (!this.map) return;

    const activeIds = new Set(this.vehicles.map(vehicle => vehicle.id));
    Array.from(this.vehicleMarkers.keys()).forEach(id => {
      if (!activeIds.has(id)) {
        this.vehicleMarkers.get(id)?.remove();
        this.vehicleMarkers.delete(id);
        this.vehiclePositions.delete(id);
      }
    });

    this.vehicles.forEach(vehicle => {
      const nextPosition = L.latLng(vehicle.latitude, vehicle.longitude);
      const existingMarker = this.vehicleMarkers.get(vehicle.id);

      if (!existingMarker) {
        const marker = L.marker(nextPosition, { icon: this.mapService.vehicleIcon(vehicle) })
          .addTo(this.map!)
          .bindPopup(this.vehiclePopup(vehicle));

        marker.on('click', () => this.zone.run(() => this.vehicleClick.emit(vehicle)));
        this.vehicleMarkers.set(vehicle.id, marker);
        this.vehiclePositions.set(vehicle.id, nextPosition);
        return;
      }

      existingMarker.setIcon(this.mapService.vehicleIcon(vehicle));
      existingMarker.setPopupContent(this.vehiclePopup(vehicle));
      this.animateMarker(vehicle.id, existingMarker, nextPosition);
    });

    if (this.followVehicle) {
      this.centerOnFirstVehicle();
    }
  }

  private animateMarker(id: string | number, marker: L.Marker, to: L.LatLng): void {
    const from = this.vehiclePositions.get(id) || marker.getLatLng();
    const steps = 24;
    let frame = 0;

    const animate = () => {
      frame += 1;
      const progress = frame / steps;
      const lat = from.lat + (to.lat - from.lat) * progress;
      const lng = from.lng + (to.lng - from.lng) * progress;
      marker.setLatLng([lat, lng]);

      if (this.followVehicle && frame % 4 === 0) {
        this.map?.panTo([lat, lng], { animate: true, duration: 0.2 });
      }

      if (frame < steps) {
        requestAnimationFrame(animate);
      } else {
        this.vehiclePositions.set(id, to);
      }
    };

    requestAnimationFrame(animate);
  }

  private centerOnFirstVehicle(): void {
    const firstVehicle = this.vehicles[0];
    if (!firstVehicle) return;
    this.map?.panTo([firstVehicle.latitude, firstVehicle.longitude], { animate: true, duration: 0.35 });
  }

  private fitMapToContent(): void {
    if (!this.map) return;

    const points = [
      ...this.mapService.toLatLngs(this.routeCoordinates()),
      ...this.vehicles.map(vehicle => L.latLng(vehicle.latitude, vehicle.longitude))
    ];

    if (points.length === 0) {
      this.map.setView(this.mapService.defaultCenter, this.mapService.defaultZoom);
      return;
    }

    if (points.length === 1) {
      this.map.setView(points[0], 13);
      return;
    }

    this.map.fitBounds(L.latLngBounds(points), { padding: [32, 32], maxZoom: 15 });
  }

  private vehiclePopup(vehicle: VehicleMarker): string {
    return `
      <strong>${vehicle.label}</strong><br>
      Driver: ${vehicle.driverName || 'Not assigned'}<br>
      Speed: ${vehicle.speed ?? 0} km/h<br>
      Status: ${vehicle.status || 'Active'}
    `;
  }

  private routeCoordinates(): MapCoordinate[] {
    if (this.start && this.end) {
      return [this.start, ...this.coordinates, this.end];
    }

    return this.coordinates;
  }

  private routeSignatureFor(coordinates: MapCoordinate[]): string {
    return coordinates.map(point => `${point.latitude.toFixed(6)},${point.longitude.toFixed(6)}`).join('|');
  }

  private handleRoutesFound(event: L.Routing.RoutingResultEvent): void {
    const firstRoute = event.routes[0];
    const summary = firstRoute?.summary;
    if (!summary) {
      return;
    }

    this.zone.run(() => this.routeDistanceKmChange.emit(Number((summary.totalDistance / 1000).toFixed(2))));
  }
}
