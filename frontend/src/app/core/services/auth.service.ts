import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: 'Admin' | 'User';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly key = 'trackx_auth';

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(tap(auth => this.save(auth)));
  }

  signup(payload: unknown): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/signup`, payload).pipe(tap(auth => this.save(auth)));
  }

  save(auth: AuthResponse): void {
    localStorage.setItem(this.key, JSON.stringify(auth));
  }

  current(): AuthResponse | null {
    const raw = localStorage.getItem(this.key);
    return raw ? JSON.parse(raw) as AuthResponse : null;
  }

  token(): string | null {
    return this.current()?.token ?? null;
  }

  isLoggedIn(): boolean {
    return !!this.token();
  }

  isAdmin(): boolean {
    return this.current()?.role === 'Admin';
  }

  logout(): void {
    localStorage.removeItem(this.key);
    this.router.navigateByUrl('/login');
  }
}
