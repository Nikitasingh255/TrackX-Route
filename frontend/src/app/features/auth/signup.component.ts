import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <form class="card auth-card" [formGroup]="form" (ngSubmit)="submit()">
        <h1>Create Account</h1>
        <div class="grid">
          <label class="field"><span>Name</span><input formControlName="name"></label>
          <label class="field"><span>Email</span><input type="email" formControlName="email"></label>
          <label class="field"><span>Password</span><input type="password" formControlName="password"></label>
          <label class="field"><span>Confirm Password</span><input type="password" formControlName="confirmPassword"></label>
          <label class="field"><span>Role</span><select formControlName="role"><option>Admin</option><option>User</option></select></label>
          @if (form.hasError('passwordMismatch')) { <div class="error">Passwords must match.</div> }
          @if (error) { <div class="error">{{ error }}</div> }
          <button [disabled]="form.invalid || loading" type="submit"><span class="material-icons">person_add</span> Signup</button>
          <a routerLink="/login">Back to login</a>
        </div>
      </form>
    </section>
  `
})
export class SignupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  loading = false;
  error = '';

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
    role: ['Admin' as 'Admin' | 'User', Validators.required]
  }, { validators: this.passwordsMatch });

  passwordsMatch(control: AbstractControl) {
    return control.get('password')?.value === control.get('confirmPassword')?.value ? null : { passwordMismatch: true };
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.auth.signup(this.form.getRawValue()).subscribe({
      next: user => this.router.navigateByUrl(user.role === 'Admin' ? '/dashboard' : '/tracking'),
      error: err => {
        this.error = err.error || 'Unable to create account.';
        this.loading = false;
      }
    });
  }
}
