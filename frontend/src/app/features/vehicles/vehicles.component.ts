import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  template: `
    <section class="page">
      <div class="page-header">
        <div class="page-title"><h1>Vehicle Management</h1><p>Create, edit, search, and monitor fleet records.</p></div>
        <button type="button" (click)="reset()"><span class="material-icons">add</span> New Vehicle</button>
      </div>

      <form class="card" [formGroup]="form" (ngSubmit)="save()">
        <div class="form-grid">
          <label class="field"><span>Vehicle Number</span><input formControlName="vehicleNumber" placeholder="DL01AB1234"></label>
          <label class="field"><span>IMEI Number</span><input formControlName="imeiNumber"></label>
          <label class="field"><span>Driver Name</span><input formControlName="driverName"></label>
          <label class="field"><span>Driver Mobile</span><input formControlName="driverMobile"></label>
          <label class="field"><span>Vehicle Type</span><input formControlName="vehicleType" placeholder="Truck"></label>
          <label class="field"><span>Status</span><select formControlName="status"><option>Active</option><option>Inactive</option><option>Maintenance</option></select></label>
        </div>
        <div class="form-actions"><button type="submit" [disabled]="form.invalid"><span class="material-icons">save</span> Save</button></div>
      </form>

      <section class="card" style="margin-top:16px">
        <div class="toolbar"><input [(ngModel)]="search" (ngModelChange)="load()" placeholder="Search vehicles"></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Vehicle</th><th>IMEI</th><th>Driver</th><th>Mobile</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              @for (vehicle of vehicles; track vehicle.id) {
                <tr>
                  <td>{{ vehicle.vehicleNumber }}</td><td>{{ vehicle.imeiNumber }}</td><td>{{ vehicle.driverName }}</td><td>{{ vehicle.driverMobile }}</td><td>{{ vehicle.vehicleType }}</td><td><span class="badge">{{ vehicle.status }}</span></td>
                  <td><button class="secondary" (click)="edit(vehicle)" type="button"><span class="material-icons">edit</span></button> <button class="danger" (click)="remove(vehicle.id)" type="button"><span class="material-icons">delete</span></button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `
})
export class VehiclesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  vehicles: any[] = [];
  search = '';
  form = this.fb.nonNullable.group({
    id: [0],
    vehicleNumber: ['', Validators.required],
    imeiNumber: ['', Validators.required],
    driverName: ['', Validators.required],
    driverMobile: ['', Validators.required],
    vehicleType: ['', Validators.required],
    status: ['Active', Validators.required]
  });

  ngOnInit(): void { this.load(); }
  load(): void { this.api.vehicles(this.search).subscribe(vehicles => this.vehicles = vehicles); }
  edit(vehicle: any): void { this.form.patchValue(vehicle); }
  reset(): void { this.form.reset({ id: 0, vehicleNumber: '', imeiNumber: '', driverName: '', driverMobile: '', vehicleType: '', status: 'Active' }); }
  save(): void { this.api.saveVehicle(this.form.getRawValue()).subscribe(() => { this.reset(); this.load(); }); }
  remove(id: number): void { this.api.deleteVehicle(id).subscribe(() => this.load()); }
}
