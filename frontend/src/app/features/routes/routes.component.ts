import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { MapComponent } from '../../shared/map/map.component';
import { MapCoordinate } from '../../shared/map/map.models';

@Component({
  selector: 'app-routes',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, MapComponent],
  template: `
    <section class="page">
      <div class="page-header">
        <div class="page-title"><h1>Route Management</h1><p>Create predefined routes with source, destination, waypoints, and tolerance.</p></div>
        <button type="button" (click)="reset()"><span class="material-icons">add</span> New Route</button>
      </div>

      <div class="grid cols-2">
        <form class="card" [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <label class="field"><span>Route Name</span><input formControlName="routeName" placeholder="Delhi to Noida"></label>
            <label class="field"><span>Distance Km</span><input type="number" formControlName="distanceKm"></label>
            <label class="field"><span>Source</span><input formControlName="source" placeholder="Depot"></label>
            <label class="field"><span>Destination</span><input formControlName="destination" placeholder="Client"></label>
            <label class="field"><span>Start Latitude</span><input type="number" step="0.000001" formControlName="startLatitude"></label>
            <label class="field"><span>Start Longitude</span><input type="number" step="0.000001" formControlName="startLongitude"></label>
            <label class="field"><span>Destination Latitude</span><input type="number" step="0.000001" formControlName="endLatitude"></label>
            <label class="field"><span>Destination Longitude</span><input type="number" step="0.000001" formControlName="endLongitude"></label>
            <label class="field"><span>Allowed Tolerance Meters</span><input type="number" formControlName="allowedToleranceMeters"></label>
          </div>
          <div class="route-coordinate-summary">
            <strong>{{ routeCoordinates.length }}</strong>
            <span>waypoints selected on map</span>
          </div>
          <div class="form-actions">
            <button class="secondary" type="button" (click)="clearWaypoints()"><span class="material-icons">backspace</span> Clear Points</button>
            <button class="secondary" type="button" (click)="loadExample()"><span class="material-icons">map</span> Example</button>
            <button type="submit" [disabled]="form.invalid"><span class="material-icons">save</span> Save</button>
          </div>
        </form>

        <app-map
          [start]="startCoordinate()"
          [end]="endCoordinate()"
          [coordinates]="routeCoordinates"
          mode="edit"
          [fullscreen]="true"
          [fitToBounds]="true"
          (coordinatesChange)="setRouteCoordinates($event)"
          (routeDistanceKmChange)="setRouteDistance($event)"
        />
      </div>

      <section class="card" style="margin-top:16px">
        <div class="toolbar"><input [(ngModel)]="search" (ngModelChange)="load()" placeholder="Search routes"></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Source</th><th>Destination</th><th>Distance</th><th>Tolerance</th><th>Actions</th></tr></thead>
            <tbody>
              @for (route of routes; track route.id) {
                <tr>
                  <td>{{ route.routeName }}</td><td>{{ route.source }}</td><td>{{ route.destination }}</td>
                  <td>{{ route.distanceKm }} km</td><td>{{ route.allowedToleranceMeters }} m</td>
                  <td>
                    <button class="secondary" (click)="viewRoute(route)" type="button"><span class="material-icons">visibility</span></button>
                    <button class="secondary" (click)="edit(route)" type="button"><span class="material-icons">edit</span></button>
                    <button class="danger" (click)="remove(route.id)" type="button"><span class="material-icons">delete</span></button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      @if (detailRouteCoordinates.length > 0) {
        <section class="card" style="margin-top:16px">
          <h2>{{ detailRouteName }} Route Details</h2>
          <app-map
            [start]="detailStartCoordinate()"
            [end]="detailEndCoordinate()"
            [coordinates]="detailWaypointCoordinates()"
            [fullscreen]="true"
            [fitToBounds]="true"
          />
        </section>
      }
    </section>
  `
})
export class RoutesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  routes: any[] = [];
  routeCoordinates: MapCoordinate[] = [];
  detailRouteName = '';
  detailRouteCoordinates: MapCoordinate[] = [];
  search = '';
  form = this.fb.nonNullable.group({
    id: [0],
    routeName: ['', Validators.required],
    source: ['', Validators.required],
    destination: ['', Validators.required],
    startLatitude: [28.6139, Validators.required],
    startLongitude: [77.2090, Validators.required],
    endLatitude: [28.5355, Validators.required],
    endLongitude: [77.3910, Validators.required],
    coordinatesJson: ['[]', Validators.required],
    distanceKm: [0, Validators.required],
    allowedToleranceMeters: [100, Validators.required]
  });

  ngOnInit(): void { this.load(); }
  load(): void { this.api.routes(this.search).subscribe(routes => this.routes = routes); }
  edit(route: any): void {
    const coordinates = this.parseCoordinates(route.coordinatesJson);
    const waypoints = this.parseCoordinates(route.waypointsJson);
    const start = this.hasSavedEndpoint(route.startLatitude, route.startLongitude)
      ? { latitude: route.startLatitude, longitude: route.startLongitude }
      : coordinates[0] || this.startCoordinate();
    const end = this.hasSavedEndpoint(route.endLatitude, route.endLongitude)
      ? { latitude: route.endLatitude, longitude: route.endLongitude }
      : coordinates.at(-1) || this.endCoordinate();
    this.form.patchValue({
      ...route,
      startLatitude: start.latitude,
      startLongitude: start.longitude,
      endLatitude: end.latitude,
      endLongitude: end.longitude
    });
    this.routeCoordinates = waypoints.length > 0 ? waypoints : coordinates.length > 2 ? coordinates.slice(1, -1) : [];
  }

  viewRoute(route: any): void {
    this.detailRouteName = route.routeName;
    this.detailRouteCoordinates = this.parseCoordinates(route.coordinatesJson);
  }

  reset(): void {
    this.form.reset({ id: 0, routeName: '', source: '', destination: '', startLatitude: 28.6139, startLongitude: 77.2090, endLatitude: 28.5355, endLongitude: 77.3910, coordinatesJson: '[]', distanceKm: 0, allowedToleranceMeters: 100 });
    this.routeCoordinates = [];
  }

  setRouteCoordinates(coordinates: MapCoordinate[]): void {
    this.routeCoordinates = coordinates;
  }

  setRouteDistance(distanceKm: number): void {
    this.form.patchValue({ distanceKm }, { emitEvent: false });
  }

  clearWaypoints(): void {
    this.routeCoordinates = [];
  }

  loadExample(): void {
    const exampleCoordinates = [{ latitude: 28.6139, longitude: 77.2090 }, { latitude: 28.5840, longitude: 77.3150 }, { latitude: 28.5355, longitude: 77.3910 }];
    this.form.patchValue({
      routeName: 'Delhi to Noida',
      source: 'Delhi',
      destination: 'Noida',
      startLatitude: 28.6139,
      startLongitude: 77.2090,
      endLatitude: 28.5355,
      endLongitude: 77.3910,
      distanceKm: 24,
      allowedToleranceMeters: 100,
      coordinatesJson: JSON.stringify(exampleCoordinates)
    });
    this.routeCoordinates = exampleCoordinates.slice(1, -1);
  }

  save(): void {
    const { startLatitude, startLongitude, endLatitude, endLongitude, ...route } = this.form.getRawValue();
    const start = this.startCoordinate();
    const end = this.endCoordinate();
    const fullCoordinates = [start, ...this.routeCoordinates, end];
    const payload = {
      ...route,
      startLatitude,
      startLongitude,
      endLatitude,
      endLongitude,
      waypointsJson: JSON.stringify(this.routeCoordinates),
      coordinatesJson: JSON.stringify(fullCoordinates)
    };
    this.api.saveRoute(payload).subscribe(() => { this.reset(); this.load(); });
  }

  remove(id: number): void { this.api.deleteRoute(id).subscribe(() => this.load()); }

  startCoordinate(): MapCoordinate {
    return {
      latitude: +this.form.controls.startLatitude.value,
      longitude: +this.form.controls.startLongitude.value
    };
  }

  endCoordinate(): MapCoordinate {
    return {
      latitude: +this.form.controls.endLatitude.value,
      longitude: +this.form.controls.endLongitude.value
    };
  }

  detailStartCoordinate(): MapCoordinate | null {
    return this.detailRouteCoordinates[0] || null;
  }

  detailEndCoordinate(): MapCoordinate | null {
    return this.detailRouteCoordinates.at(-1) || null;
  }

  detailWaypointCoordinates(): MapCoordinate[] {
    return this.detailRouteCoordinates.length > 2 ? this.detailRouteCoordinates.slice(1, -1) : [];
  }

  private parseCoordinates(value: string): MapCoordinate[] {
    try {
      const parsed = JSON.parse(value || '[]') as MapCoordinate[];
      return Array.isArray(parsed)
        ? parsed.filter(point => Number.isFinite(point.latitude) && Number.isFinite(point.longitude))
        : [];
    } catch {
      return [];
    }
  }

  private hasSavedEndpoint(latitude: number, longitude: number): boolean {
    return Number.isFinite(latitude) && Number.isFinite(longitude) && (latitude !== 0 || longitude !== 0);
  }
}
