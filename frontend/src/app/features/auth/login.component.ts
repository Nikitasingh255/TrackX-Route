import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <form class="card auth-card" [formGroup]="form" (ngSubmit)="submit()">
        <h1>TrackX Route</h1>
        <p class="page-title">Sign in with your email and password.</p>
        <div class="grid">
          <label class="field">
            <span>Email</span>
            <input type="email" formControlName="email" placeholder="admin@trackx.com">
          </label>
          <label class="field">
            <span>Password</span>
            <input type="password" formControlName="password" placeholder="Password">
          </label>
          @if (error) { <div class="error">{{ error }}</div> }
          <button [disabled]="form.invalid || loading" type="submit"><span class="material-icons">login</span> Login</button>
          <a routerLink="/signup">Create an account</a>
        </div>
      </form>
    </section>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  loading = false;
  error = '';

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.auth.login(this.form.getRawValue()).subscribe({
      next: user => this.router.navigateByUrl(user.role === 'Admin' ? '/dashboard' : '/tracking'),
      error: err => {
        this.error = err.error || 'Unable to login.';
        this.loading = false;
      }
    });
  }
}
