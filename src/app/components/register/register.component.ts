import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

const passwordsMatch = (g: AbstractControl): ValidationErrors | null =>
  g.get('password')?.value === g.get('confirm')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="panel">
      <h1>Create account</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Full name
          <input formControlName="name" autocomplete="name">
          @if (form.controls.name.touched && form.controls.name.invalid) {
            <span class="error">Enter your name.</span>
          }
        </label>
        <label>Email
          <input type="email" formControlName="email" autocomplete="email">
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <span class="error">Enter a valid email address.</span>
          }
        </label>
        <label>Password
          <input type="password" formControlName="password" autocomplete="new-password">
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <span class="error">Use at least 8 characters.</span>
          }
        </label>
        <label>Confirm password
          <input type="password" formControlName="confirm" autocomplete="new-password">
          @if (form.controls.confirm.touched && form.hasError('mismatch')) {
            <span class="error">Passwords do not match.</span>
          }
        </label>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <button [disabled]="form.invalid">Create account</button>
      </form>
      <p>Already registered? <a routerLink="/login">Log in</a></p>
    </section>`
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly error = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required]
  }, { validators: passwordsMatch });

  async submit(): Promise<void> {
    if (this.form.invalid) return;
    const { name, email, password } = this.form.getRawValue();
    if (await this.auth.register(name, email, password)) {
      this.router.navigate(['/login'], { queryParams: { registered: true } });
    } else {
      this.error.set('That email is already registered. Log in instead.');
    }
  }
}
