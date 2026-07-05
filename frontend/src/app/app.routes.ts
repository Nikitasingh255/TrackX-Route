import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { LoginComponent } from './features/auth/login.component';
import { SignupComponent } from './features/auth/signup.component';
import { ShellComponent } from './layout/shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { RoutesComponent } from './features/routes/routes.component';
import { VehiclesComponent } from './features/vehicles/vehicles.component';
import { AssignmentsComponent } from './features/assignments/assignments.component';
import { TrackingComponent } from './features/tracking/tracking.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'routes', component: RoutesComponent, canActivate: [adminGuard] },
      { path: 'vehicles', component: VehiclesComponent, canActivate: [adminGuard] },
      { path: 'assignments', component: AssignmentsComponent, canActivate: [adminGuard] },
      { path: 'tracking', component: TrackingComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
