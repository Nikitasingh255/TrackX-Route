import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  template: `
    <section class="page">
      <div class="page-header">
        <div class="page-title">
          <h1>TrackX-Compliance Dashboard</h1>
          <p>Vehicles, routes, assignments, and deviation alerts.</p>
        </div>
      </div>

      <div class="grid cols-4">
        <article class="card stat"><span>Total Vehicles<strong>{{ data?.totalVehicles || 0 }}</strong></span><span class="material-icons">local_shipping</span></article>
        <article class="card stat"><span>Total Routes<strong>{{ data?.totalRoutes || 0 }}</strong></span><span class="material-icons">alt_route</span></article>
        <article class="card stat"><span>Assigned Vehicles<strong>{{ data?.assignedVehicles || 0 }}</strong></span><span class="material-icons">assignment_turned_in</span></article>
        <article class="card stat"><span>Active Alerts<strong>{{ data?.activeRouteAlerts || 0 }}</strong></span><span class="material-icons">warning</span></article>
      </div>

      <div class="grid cols-2" style="margin-top:16px">
        <section class="card">
          <h2>Latest Notifications</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Vehicle</th><th>Message</th><th>Status</th><th>Time</th></tr></thead>
              <tbody>
                @for (item of data?.latestNotifications || []; track item.id) {
                  <tr><td>{{ item.vehicleNumber }}</td><td>{{ item.message }}</td><td><span class="badge alert">{{ item.status }}</span></td><td>{{ item.createdAt | date:'short' }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        </section>
        <section class="card">
          <h2>Recent Vehicle Activity</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Vehicle</th><th>Speed</th><th>Ignition</th><th>GPS Time</th></tr></thead>
              <tbody>
                @for (item of data?.recentActivity || []; track item.gpsTime) {
                  <tr><td>{{ item.vehicleNumber }}</td><td>{{ item.speed }} km/h</td><td>{{ item.ignitionStatus ? 'On' : 'Off' }}</td><td>{{ item.gpsTime | date:'short' }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  `
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  data: any;

  ngOnInit(): void {
    this.api.dashboard().subscribe(data => this.data = data);
  }
}
