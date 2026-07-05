import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styles: [`
    .shell { min-height: 100vh; display: grid; grid-template-columns: 232px minmax(0, 1fr); background: var(--bg); }
    .sidenav {
      background: var(--surface);
      border-right: 1px solid var(--line);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand { height: 40px; display: flex; align-items: center; gap: 10px; padding: 0 8px; font-weight: 600; color: var(--text); }
    .brand-logo { width: 30px; height: 30px; object-fit: contain; flex: 0 0 auto; }
    .new-button { width: 100%; background: var(--text); border-color: var(--text); min-height: 38px; font-weight: 600; }
    .nav-group { display: grid; gap: 2px; }
    .nav-label { color: var(--muted); font-size: 11px; font-weight: 600; text-transform: uppercase; padding: 10px 8px 5px; }
    nav { display: grid; gap: 2px; }
    nav a {
      min-height: 34px;
      padding: 7px 8px;
      border-radius: 6px;
      color: #3d4047;
      display: flex;
      align-items: center;
      gap: 9px;
      font-weight: 500;
    }
    nav a .material-icons { color: var(--muted); font-size: 19px; }
    nav a.active, nav a:hover { background: var(--surface-hover); color: var(--text); }
    nav a.active .material-icons { color: var(--primary); }
    .sidebar-footer { margin-top: auto; border-top: 1px solid var(--line); padding-top: 12px; display: grid; gap: 10px; }
    .user-card { display: grid; grid-template-columns: 32px 1fr; gap: 10px; align-items: center; min-width: 0; }
    .avatar { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: #d7cfff; color: #412f9c; font-weight: 700; }
    .user-name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { color: var(--muted); font-size: 12px; }
    .workspace { min-width: 0; display: grid; grid-template-rows: auto 1fr; }
    .topbar {
      height: 57px;
      background: var(--surface);
      border-bottom: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 0 20px;
      position: sticky;
      top: 0;
      z-index: 4;
    }
    .topbar-title { display: flex; align-items: center; gap: 8px; color: var(--muted); font-weight: 500; white-space: nowrap; }
    .search { flex: 1; max-width: 520px; min-width: 220px; position: relative; }
    .search .material-icons { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 18px; }
    .search input { padding-left: 36px; min-height: 36px; background: var(--surface-muted); }
    .topbar-actions { display: flex; align-items: center; gap: 8px; }
    main { min-width: 0; }
    @media (max-width: 800px) {
      .shell { grid-template-columns: 1fr; }
      .sidenav { height: auto; position: static; }
      nav { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      nav a { justify-content: center; }
      .topbar { position: static; flex-wrap: wrap; height: auto; padding: 12px; }
      .search { min-width: 100%; order: 2; }
    }
  `],
  template: `
    <div class="shell">
      <aside class="sidenav">
        <div class="brand">
          <img class="brand-logo" src="assets/velotis-logo.webp" alt="Velotis logo" >
          <span>Track-X Compliance</span>
        </div>
        <button class="new-button" routerLink="/routes" type="button"><span class="material-icons">add</span> Create Route</button>
        <div class="nav-group">
          <div class="nav-label">Workspace</div>
          <nav>
            <a routerLink="/dashboard" routerLinkActive="active"><span class="material-icons">home</span> Home</a>
            @if (auth.isAdmin()) {
              <a routerLink="/routes" routerLinkActive="active"><span class="material-icons">alt_route</span> Routes</a>
              <a routerLink="/vehicles" routerLinkActive="active"><span class="material-icons">local_shipping</span> Vehicles</a>
              <a routerLink="/assignments" routerLinkActive="active"><span class="material-icons">assignment</span> Assignments</a>
            }
            <a routerLink="/tracking" routerLinkActive="active"><span class="material-icons">my_location</span> Live Tracking</a>
          </nav>
        </div>
        <div class="nav-group">
          <div class="nav-label">Operations</div>
          <nav>
            <a routerLink="/dashboard"><span class="material-icons">notifications</span> Alerts</a>
            <a routerLink="/tracking"><span class="material-icons">speed</span> GPS Feed</a>
          </nav>
        </div>
        <div class="sidebar-footer">
          <div class="user-card">
            <div class="avatar">{{ (auth.current()?.name || 'U').charAt(0) }}</div>
            <div>
              <div class="user-name">{{ auth.current()?.name }}</div>
              <div class="user-role">{{ auth.current()?.role }}</div>
            </div>
          </div>
          <button class="secondary" type="button" (click)="auth.logout()"><span class="material-icons">logout</span> Logout</button>
        </div>
      </aside>
      <section class="workspace">
        <header class="topbar">
          <div class="topbar-title"><span class="material-icons">folder</span> Track-X Compliance</div>
          <label class="search">
            <span class="material-icons">search</span>
            <input placeholder="Search vehicles, routes, alerts">
          </label>
          <div class="topbar-actions">
            <button class="secondary" type="button"><span class="material-icons">help</span></button>
            <button class="secondary" type="button"><span class="material-icons">notifications</span></button>
          </div>
        </header>
        <main><router-outlet /></main>
      </section>
    </div>
  `
})
export class ShellComponent {
  readonly auth = inject(AuthService);
}
