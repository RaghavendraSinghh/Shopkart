import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="panel">
      <h1>Log in</h1>
      @if (registered) { <p role="status">Account created. Log in to continue.</p> }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Email
          <input type="email" formControlName="email" autocomplete="email">
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <span class="error">Enter a valid email address.</span>
          }
        </label>
        <label>Password
          <input type="password" formControlName="password" autocomplete="current-password">
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <span class="error">Enter your password.</span>
          }
        </label>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <button [disabled]="form.invalid">Log in</button>
      </form>
      <p>New here? <a routerLink="/register">Create an account</a></p>
    </section>`
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly registered = inject(ActivatedRoute).snapshot.queryParamMap.has('registered');
  readonly next = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
  readonly error = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  async submit(): Promise<void> {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    if (await this.auth.login(email, password)) this.router.navigateByUrl(this.auth.user()?.role === 'admin' && this.next === '/dashboard' ? '/admin' : this.next);
    else this.error.set('Email or password is incorrect.');
  }
}
