import { Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { MapComponent } from '../../shared/map/map.component';
import { MapCoordinate, VehicleMarker } from '../../shared/map/map.models';

@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, MapComponent],
  template: `
    <section class="page">
      <div class="page-header">
        <div class="page-title"><h1>Vehicle Route Assignment</h1><p>Assign vehicles to predefined routes and configure deviation tolerance.</p></div>
        <button type="button" (click)="reset()"><span class="material-icons">add</span> New Assignment</button>
      </div>

      <div class="grid cols-2">
        <form class="card" [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <label class="field"><span>Vehicle</span><select formControlName="vehicleId">@for (v of vehicles; track v.id) { <option [value]="v.id">{{ v.vehicleNumber }}</option> }</select></label>
            <label class="field"><span>Route</span><select formControlName="routePlanId">@for (r of routes; track r.id) { <option [value]="r.id">{{ r.routeName }}</option> }</select></label>
            <label class="field"><span>Start Date</span><input type="datetime-local" formControlName="startDate"></label>
            <label class="field"><span>End Date</span><input type="datetime-local" formControlName="endDate"></label>
            <label class="field"><span>Allowed Deviation Meters</span><input type="number" formControlName="allowedDeviationMeters"></label>
            <label class="field"><span>Status</span><select formControlName="status"><option>Active</option><option>Completed</option><option>Cancelled</option></select></label>
          </div>
          <div class="form-actions"><button type="submit" [disabled]="form.invalid"><span class="material-icons">save</span> Save</button></div>
        </form>

        <app-map
          [coordinates]="selectedRouteCoordinates()"
          [vehicles]="selectedVehicleMarkers()"
          [fullscreen]="true"
          [fitToBounds]="true"
        />
      </div>

      <section class="card" style="margin-top:16px">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Vehicle</th><th>Route</th><th>Start</th><th>End</th><th>Deviation</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              @for (item of assignments; track item.id) {
                <tr>
                  <td>{{ item.vehicleNumber }}</td><td>{{ item.routeName }}</td><td>{{ item.startDate | date:'short' }}</td><td>{{ item.endDate | date:'short' }}</td><td>{{ item.allowedDeviationMeters }} m</td><td><span class="badge">{{ item.status }}</span></td>
                  <td><button class="secondary" type="button" (click)="edit(item)"><span class="material-icons">edit</span></button> <button class="danger" type="button" (click)="remove(item.id)"><span class="material-icons">delete</span></button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `
})
export class AssignmentsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  assignments: any[] = [];
  vehicles: any[] = [];
  routes: any[] = [];
  form = this.fb.nonNullable.group({
    id: [0],
    vehicleId: [0, Validators.required],
    routePlanId: [0, Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    allowedDeviationMeters: [100, Validators.required],
    status: ['Active', Validators.required]
  });

  ngOnInit(): void {
    this.api.vehicles().subscribe(vehicles => this.vehicles = vehicles);
    this.api.routes().subscribe(routes => this.routes = routes);
    this.load();
  }

  load(): void { this.api.assignments().subscribe(assignments => this.assignments = assignments); }
  edit(item: any): void {
    this.form.patchValue({
      ...item,
      startDate: this.toLocalInput(item.startDate),
      endDate: this.toLocalInput(item.endDate)
    });
  }
  reset(): void { this.form.reset({ id: 0, vehicleId: 0, routePlanId: 0, startDate: '', endDate: '', allowedDeviationMeters: 100, status: 'Active' }); }
  save(): void {
    const raw = this.form.getRawValue();
    this.api.saveAssignment({ ...raw, vehicleId: +raw.vehicleId, routePlanId: +raw.routePlanId }).subscribe(() => { this.reset(); this.load(); });
  }
  remove(id: number): void { this.api.deleteAssignment(id).subscribe(() => this.load()); }
  private toLocalInput(value: string): string { return value ? value.slice(0, 16) : ''; }

  selectedRouteCoordinates(): MapCoordinate[] {
    const routeId = +this.form.controls.routePlanId.value;
    const route = this.routes.find(item => item.id === routeId);
    return this.parseCoordinates(route?.coordinatesJson);
  }

  selectedVehicleMarkers(): VehicleMarker[] {
    const coordinates = this.selectedRouteCoordinates();
    const vehicleId = +this.form.controls.vehicleId.value;
    const vehicle = this.vehicles.find(item => item.id === vehicleId);
    const position = coordinates[0];

    if (!vehicle || !position) {
      return [];
    }

    return [{
      id: vehicle.id,
      latitude: position.latitude,
      longitude: position.longitude,
      label: vehicle.vehicleNumber,
      driverName: vehicle.driverName,
      status: vehicle.status,
      iconColor: '#ec4e02'
    }];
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
