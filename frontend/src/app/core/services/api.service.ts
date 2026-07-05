import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  dashboard() { return this.http.get<any>(`${this.api}/dashboard`); }
  routes(search = '') { return this.http.get<any[]>(`${this.api}/routes`, { params: search ? { search } : {} }); }
  saveRoute(route: any) { return route.id ? this.http.put(`${this.api}/routes/${route.id}`, route) : this.http.post(`${this.api}/routes`, route); }
  deleteRoute(id: number) { return this.http.delete(`${this.api}/routes/${id}`); }
  vehicles(search = '') { return this.http.get<any[]>(`${this.api}/vehicles`, { params: search ? { search } : {} }); }
  saveVehicle(vehicle: any) { return vehicle.id ? this.http.put(`${this.api}/vehicles/${vehicle.id}`, vehicle) : this.http.post(`${this.api}/vehicles`, vehicle); }
  deleteVehicle(id: number) { return this.http.delete(`${this.api}/vehicles/${id}`); }
  assignments() { return this.http.get<any[]>(`${this.api}/assignments`); }
  saveAssignment(assignment: any) { return assignment.id ? this.http.put(`${this.api}/assignments/${assignment.id}`, assignment) : this.http.post(`${this.api}/assignments`, assignment); }
  deleteAssignment(id: number) { return this.http.delete(`${this.api}/assignments/${id}`); }
  updateLocation(location: any) { return this.http.post(`${this.api}/vehicle-location/update`, location); }
}
