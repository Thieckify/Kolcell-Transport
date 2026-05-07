import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';


// Guard 1 : bloque les non-connectés
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true;
  }

  // Pas connecté → redirection vers /login
  router.navigate(['/login']);
  return false;
};

// Guard 2 : réservé aux clients
export const clientGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isClient()) return true;

  router.navigate(['/login']);
  return false;
};


// Guard 3 : réservé aux transporteurs
export const transporteurGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isTransporteur()) return true;

  router.navigate(['/login']);
  return false;
};


// Guard 4 : réservé aux admins
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAdmin()) return true;

  router.navigate(['/login']);
  return false;
};