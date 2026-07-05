import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { MapComponent } from '../../shared/map/map.component';
import { MapCoordinate, VehicleMarker } from '../../shared/map/map.models';

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [ReactiveFormsModule, JsonPipe, MapComponent],
  template: `
    <section class="page">
      <div class="page-header">
        <div class="page-title"><h1>Live Vehicle Tracking</h1><p>Submit GPS data and test automatic route deviation alerts.</p></div>
      </div>

      <div class="grid cols-2">
        <form class="card" [formGroup]="form" (ngSubmit)="send()">
          <div class="form-grid">
            <label class="field"><span>Vehicle</span><select formControlName="vehicleId">@for (v of vehicles; track v.id) { <option [value]="v.id">{{ v.vehicleNumber }}</option> }</select></label>
            <label class="field"><span>Route</span><select formControlName="routePlanId">@for (r of routes; track r.id) { <option [value]="r.id">{{ r.routeName }}</option> }</select></label>
            <label class="field"><span>Speed</span><input type="number" formControlName="speed"></label>
            <label class="field"><span>Latitude</span><input type="number" step="0.000001" formControlName="latitude"></label>
            <label class="field"><span>Longitude</span><input type="number" step="0.000001" formControlName="longitude"></label>
            <label class="field"><span>GPS Time</span><input type="datetime-local" formControlName="gpsTime"></label>
            <label class="field"><span>Ignition</span><select formControlName="ignitionStatus"><option [ngValue]="true">On</option><option [ngValue]="false">Off</option></select></label>
          </div>
          <div class="form-actions"><button type="submit" [disabled]="form.invalid"><span class="material-icons">send</span> Update Location</button></div>
        </form>

        <section class="card">
          <h2>Live Map</h2>
          <app-map
            [coordinates]="selectedRouteCoordinates"
            [vehicles]="trackingVehicles"
            mode="tracking"
            [fullscreen]="true"
            [fitToBounds]="false"
            [showFollowButton]="true"
          />
          @if (result) {
            <pre>{{ result | json }}</pre>
          }
        </section>
      </div>
    </section>
  `
})
export class TrackingComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  vehicles: any[] = [];
  routes: any[] = [];
  selectedRouteCoordinates: MapCoordinate[] = [];
  trackingVehicles: VehicleMarker[] = [];
  result: any;
  private simulationStep = 0;
  private simulationTimer?: ReturnType<typeof setInterval>;

  form = this.fb.nonNullable.group({
    vehicleId: [0, Validators.required],
    routePlanId: [0, Validators.required],
    latitude: [28.6139, Validators.required],
    longitude: [77.209, Validators.required],
    speed: [40, Validators.required],
    ignitionStatus: [true, Validators.required],
    gpsTime: [new Date().toISOString().slice(0, 16), Validators.required]
  });

  ngOnInit(): void {
    this.api.vehicles().subscribe(vehicles => {
      this.vehicles = vehicles;
      if (vehicles[0]) {
        this.form.patchValue({ vehicleId: vehicles[0].id });
      }
      this.refreshTrackingVehicles();
    });

    this.api.routes().subscribe(routes => {
      this.routes = routes;
      if (routes[0]) {
        this.form.patchValue({ routePlanId: routes[0].id });
      }
      this.updateSelectedRoute();
      this.refreshTrackingVehicles();
    });

    this.form.controls.routePlanId.valueChanges.subscribe(() => {
      this.simulationStep = 0;
      this.updateSelectedRoute();
      this.refreshTrackingVehicles();
    });

    this.form.controls.vehicleId.valueChanges.subscribe(() => this.refreshTrackingVehicles());
    this.startSimulation();
  }

  ngOnDestroy(): void {
    if (this.simulationTimer) {
      clearInterval(this.simulationTimer);
    }
  }

  send(): void {
    const raw = this.form.getRawValue();
    this.api.updateLocation({ ...raw, vehicleId: +raw.vehicleId, gpsTime: new Date(raw.gpsTime).toISOString() })
      .subscribe(result => {
        this.result = result;
        this.refreshTrackingVehicles({
          latitude: +raw.latitude,
          longitude: +raw.longitude,
          speed: +raw.speed
        });
      });
  }

  private startSimulation(): void {
    this.simulationTimer = setInterval(() => {
      this.simulationStep += 1;
      this.refreshTrackingVehicles();
    }, 2200);
  }

  private updateSelectedRoute(): void {
    const routeId = +this.form.controls.routePlanId.value;
    const route = this.routes.find(item => item.id === routeId);
    this.selectedRouteCoordinates = this.parseCoordinates(route?.coordinatesJson);
  }

  private refreshTrackingVehicles(primaryOverride?: { latitude: number; longitude: number; speed: number }): void {
    const route = this.selectedRouteCoordinates.length > 0
      ? this.selectedRouteCoordinates
      : [{ latitude: 28.6139, longitude: 77.2090 }, { latitude: 28.5840, longitude: 77.3150 }, { latitude: 28.5355, longitude: 77.3910 }];

    const selectedVehicleId = +this.form.controls.vehicleId.value;
    const demoVehicles = this.vehicles.length > 1
      ? this.vehicles
      : [
          ...this.vehicles,
          { id: 'demo-2', vehicleNumber: 'DEMO-VAN-02', driverName: 'Dummy Driver', status: 'Active' },
          { id: 'demo-3', vehicleNumber: 'DEMO-TRUCK-03', driverName: 'Demo Operator', status: 'Active' }
        ];
    const selectedVehicle = this.vehicles.find(vehicle => vehicle.id === selectedVehicleId) || this.vehicles[0];

    const markers: VehicleMarker[] = demoVehicles.slice(0, 3).map((vehicle, index) => {
      const point = route[(this.simulationStep + index) % route.length];
      return {
        id: vehicle.id,
        latitude: point.latitude,
        longitude: point.longitude,
        label: vehicle.vehicleNumber,
        driverName: vehicle.driverName,
        speed: 35 + index * 8,
        status: vehicle.status || 'Active',
        iconColor: ['#0f87ff', '#00a11b', '#ec4e02'][index % 3]
      };
    });

    if (selectedVehicle && primaryOverride) {
      const selectedMarkerIndex = markers.findIndex(marker => marker.id === selectedVehicle.id);
      const selectedMarker = {
        id: selectedVehicle.id,
        latitude: primaryOverride.latitude,
        longitude: primaryOverride.longitude,
        label: selectedVehicle.vehicleNumber,
        driverName: selectedVehicle.driverName,
        speed: primaryOverride.speed,
        status: selectedVehicle.status || 'Active',
        iconColor: '#ec4e02'
      };

      if (selectedMarkerIndex >= 0) {
        markers[selectedMarkerIndex] = selectedMarker;
      } else {
        markers.unshift(selectedMarker);
      }
    }

    this.trackingVehicles = markers;
  }

  private parseCoordinates(value: string | undefined): MapCoordinate[] {
    try {
      const parsed = JSON.parse(value || '[]') as MapCoordinate[];
      return Array.isArray(parsed)
        ? parsed.filter(point => Number.isFinite(point.latitude) && Number.isFinite(point.longitude))
        : [];
    } catch {
      return [];
    }
  }
}
