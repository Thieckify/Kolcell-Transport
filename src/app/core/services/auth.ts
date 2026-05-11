import { Injectable, computed, inject, signal } from '@angular/core';
import { defer, map, Observable, switchMap, throwError } from 'rxjs';
import { User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase';
import { RegisterTransporteurDto } from '../models/auth.dto';


// Profil utilisateur tel qu'il est stocké dans la table 'profiles'
export interface Profile {
  id: string;
  nom: string;
  telephone: string | null;
  role: 'client' | 'transporteur' | 'admin';
  banni: boolean;
  banni_raison: string | null;
  banni_le: string | null;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Injection du service Supabase pour accéder à la connexion
  private supabase = inject(SupabaseService);

  // Signals : l'état d'authentification, lisible par toute l'app
  currentUser = signal<User | null>(null);
  currentProfile = signal<Profile | null>(null);

  // Signaux dérivés : recalculés automatiquement
  isLoggedIn = computed(() => this.currentUser() !== null);
  isAdmin = computed(() => this.currentProfile()?.role === 'admin');
  isTransporteur = computed(() => this.currentProfile()?.role === 'transporteur');
  isClient = computed(() => this.currentProfile()?.role === 'client');
  
  
  constructor() {
  this.ecouterChangements();
}


// Appelée au démarrage de l'app (bloque jusqu'à la restauration)
async attendreSession(): Promise<void> {
  const { data } = await this.supabase.client.auth.getSession();
  this.currentUser.set(data.session?.user ?? null);
  if (data.session?.user) {
    await this.chargerProfil(data.session.user.id);
  }
}

  // Écoute permanente : se déclenche à chaque login/logout/refresh
  private ecouterChangements(): void {
    this.supabase.client.auth.onAuthStateChange((_event, session) => {
      this.currentUser.set(session?.user ?? null);
      if (session?.user) {
        this.chargerProfil(session.user.id);
      } else {
        this.currentProfile.set(null);
      }
    });
  }

  // Charge le profil (avec le rôle) depuis la table 'profiles'
  // Si l'utilisateur est banni, on le déconnecte automatiquement
  private async chargerProfil(userId: string): Promise<void> {
    const { data, error } = await this.supabase.client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return;

    // Si l'user est banni, on le déconnecte immédiatement
    if (data.banni) {
      console.warn('Utilisateur banni :', data.banni_raison);
      await this.supabase.client.auth.signOut();
      this.currentProfile.set(null);
      return;
    }

    this.currentProfile.set(data as Profile);
  }

  // REGISTER — Crée un nouveau compte (le trigger SQL crée le profil)
  register(email: string, password: string, nom: string, telephone: string): Observable<void> {
    return defer(() =>
      this.supabase.client.auth.signUp({
        email,
        password,
        options: {
          // Ces infos arrivent dans NEW.raw_user_meta_data côté trigger
          data: { nom, telephone, role: 'client' },
        },
      }),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
      }),
    );
  }

      // REGISTER TRANSPORTEUR — Crée le compte + la fiche transporteur liée
  registerTransporteur(dto: RegisterTransporteurDto): Observable<void> {

    // 1. Créer le compte avec role='transporteur'
    return defer(() =>
      this.supabase.client.auth.signUp({
        email: dto.email,
        password: dto.password,
        options: {
          data: { nom: dto.nomGerant, telephone: dto.telephone, role: 'transporteur' }
        }
      })
    ).pipe(

      // 2. Quand le signUp est OK, on enchaîne avec la création de la fiche
      switchMap(response => {
        if (response.error) {
          return throwError(() => new Error(response.error.message));
        }

        const userId = response.data.user?.id;
        if (!userId) {
          return throwError(() => new Error('Création utilisateur incomplète.'));
        }

        // 3. Création de la fiche transporteur liée par user_id
        return defer(() =>
          this.supabase.client.from('transporteurs').insert({
            nom: dto.nomSociete,
            description: dto.description,
            destinations: dto.destinations,
            prix_depart: dto.prixDepart,
            note_etoiles: 0,
            image_url: dto.imageUrl,
            telephone: dto.telephone,
            disponible: true,
            user_id: userId
          })
        ).pipe(
          map(insertResponse => {
            if (insertResponse.error) {
              throw new Error(insertResponse.error.message);
            }
          })
        );
      })
    );
  }

  // LOGIN — Connexion par email + mot de passe
  login(email: string, password: string): Observable<void> {
    return defer(() => this.supabase.client.auth.signInWithPassword({ email, password })).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
      }),
    );
  }

  // LOGOUT — Déconnexion
  logout(): Observable<void> {
    return defer(() => this.supabase.client.auth.signOut()).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
      }),
    );
  }

    // Met à jour le profil de l'utilisateur connecté (nom, téléphone)
  updateProfil(changes: { nom?: string; telephone?: string }): Observable<void> {
    const userId = this.currentUser()?.id;
    if (!userId) {
      return throwError(() => new Error('Utilisateur non connecté.'));
    }

    return defer(() =>
      this.supabase.client
        .from('profiles')
        .update(changes)
        .eq('id', userId)
        .select()
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        // Met à jour le signal local pour que la navbar se rafraîchisse
        this.currentProfile.set(response.data as Profile);
      })
    );
  }
}
