import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () =>
  inject(AuthService).user() ? true : inject(Router).createUrlTree(['/login']);

export const guestGuard: CanActivateFn = () => {
  const u = inject(AuthService).user();
  return u ? inject(Router).createUrlTree([u.role === 'admin' ? '/admin' : '/dashboard']) : true;
};

/** Only role "admin" may enter; normal users go to their dashboard. */
export const adminGuard: CanActivateFn = () => {
  const u = inject(AuthService).user();
  const router = inject(Router);
  return !u ? router.createUrlTree(['/login']) : u.role === 'admin' ? true : router.createUrlTree(['/dashboard']);
};
