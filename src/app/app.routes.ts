import { Routes } from '@angular/router';
import { authGuard, clientGuard, transporteurGuard, adminGuard } from './core/guards/auth.guard';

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

  // Transporteurs (vitrine publique)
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

  // Commandes (client uniquement)
  {
    path: 'commandes/new',
    loadComponent: () =>
      import('./features/commandes/commande-create/commande-create').then((m) => m.CommandeCreate),
    canActivate: [clientGuard], // Seuls les clients connectés peuvent créer une commande
  },

  // Suivi (utilisateur connecté) — sera scindé plus tard en /mes-commandes et /transporteur/livraisons
  {
    path: 'suivi',
    loadComponent: () =>
      import('./features/suivi/suivi-livraison/suivi-livraison').then((m) => m.SuiviLivraison),
    canActivate: [authGuard],
  },

  // Espace transporteur (transporteurGuard)
  {
    path: 'transporteur',
    canActivate: [transporteurGuard],
    children: [
      {
        path: '', // /transporteur → dashboard
        loadComponent: () =>
          import('./features/transporteur/dashboard-transporteur/dashboard-transporteur').then(
            (m) => m.DashboardTransporteur,
          ),
      },
      {
        path: 'demandes', // /transporteur/demandes → liste des demandes en attente
        loadComponent: () =>
          import('./features/transporteur/demandes-transporteur/demandes-transporteur').then(
            (m) => m.DemandesTransporteur,
          ),
      },
      {
        path: 'livraisons', // /transporteur/livraisons → mes commandes acceptées
        loadComponent: () =>
          import('./features/transporteur/livraisons-transporteur/livraisons-transporteur').then(
            (m) => m.LivraisonsTransporteur,
          ),
      },
      {
        path: 'profil', // /transporteur/profil → modifier ma fiche société
        loadComponent: () =>
          import('./features/transporteur/profil-transporteur/profil-transporteur').then(
            (m) => m.ProfilTransporteur,
          ),
      },
    ],
  },
  // Espace admin (adminGuard) — à activer dans une étape suivante

  // Toute URL inconnue → retour à l'accueil
  { path: '**', redirectTo: 'transporteurs' },
];
