import { Routes } from '@angular/router';
import {
  authGuard,
  clientGuard,
  transporteurGuard,
  adminGuard
} from './core/guards/auth.guard';

export const routes: Routes = [
  // "" = page d'accueil → redirige vers /transporteurs automatiquement
  { path: '', redirectTo: 'transporteurs', pathMatch: 'full' },

  // Authentification
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'register-transporteur',
    loadComponent: () =>
      import('./features/auth/register-transporteur/register-transporteur').then(
        (m) => m.RegisterTransporteur,
      ),
  },

  // Transporteurs
  {
    path: 'transporteurs',
    loadComponent: () =>
      import('./features/transporteurs/transporteur-list/transporteur-list').then(
        (m) => m.TransporteurList,
      ),
  },
  {
    path: 'transporteurs/:id', // :id = paramètre dynamique ex: /transporteurs/3
    loadComponent: () =>
      import('./features/transporteurs/transporteur-detail/transporteur-detail').then(
        (m) => m.TransporteurDetail,
      ),
  },

  // Commandes
  {
    path: 'commandes/new',
    loadComponent: () =>
      import('./features/commandes/commande-create/commande-create').then((m) => m.CommandeCreate),
    canActivate: [authGuard, clientGuard], // Seuls les clients connectés peuvent créer une commande
  },

  // Suivi
  {
    path: 'suivi',
    loadComponent: () =>
      import('./features/suivi/suivi-livraison/suivi-livraison').then((m) => m.SuiviLivraison),
  },

  // Toute URL inconnue → retour à l'accueil
  { path: '**', redirectTo: 'transporteurs' },
];
