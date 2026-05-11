import { Routes } from '@angular/router';
import { authGuard, clientGuard, transporteurGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // "" = page d'accueil → redirige vers /transporteurs automatiquement
  {
    path: '',
    loadComponent: () => import('./features/public/home/home').then((m) => m.Home),
  },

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
  {
    path: 'mes-commandes', // /mes-commandes → liste filtrée par clientId
    loadComponent: () =>
      import('./features/client/mes-commandes/mes-commandes').then((m) => m.MesCommandes),
    canActivate: [clientGuard],
  },
  {
    path: 'commandes/:id', // /commandes/3 → détail d'une commande
    loadComponent: () =>
      import('./features/client/commande-detail/commande-detail').then((m) => m.CommandeDetail),
    canActivate: [clientGuard],
  },
  {
    path: 'profil-client',
    loadComponent: () =>
      import('./features/client/profil-client/profil-client').then((m) => m.ProfilClient),
    canActivate: [clientGuard],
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
  // Espace admin (adminGuard)
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: '', // /admin → dashboard admin
        loadComponent: () =>
          import('./features/admin/dashboard-admin/dashboard-admin').then((m) => m.DashboardAdmin),
      },
      {
        path: 'utilisateurs', // /admin/utilisateurs
        loadComponent: () =>
          import('./features/admin/utilisateurs-admin/utilisateurs-admin').then(
            (m) => m.UtilisateursAdmin,
          ),
      },
      {
        path: 'transporteurs', // /admin/transporteurs
        loadComponent: () =>
          import('./features/admin/transporteurs-admin/transporteurs-admin').then(
            (m) => m.TransporteursAdmin,
          ),
      },
      {
        path: 'commandes', // /admin/commandes
        loadComponent: () =>
          import('./features/admin/commandes-admin/commandes-admin').then((m) => m.CommandesAdmin),
      },
      {
        path: 'audit', // /admin/audit
        loadComponent: () =>
          import('./features/admin/audit-admin/audit-admin').then((m) => m.AuditAdmin),
      },
    ],
  },

  // Toute URL inconnue → retour à l'accueil
  // Toute URL inconnue → page 404
{
  path: '**',
  loadComponent: () =>
    import('./features/public/not-found/not-found').then((m) => m.NotFound),
},
];
