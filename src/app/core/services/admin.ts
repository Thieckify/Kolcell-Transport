import { Injectable, inject } from '@angular/core';
import { defer, forkJoin, map, Observable } from 'rxjs';
import { SupabaseService } from './supabase';
import { Profile } from './auth';
import { Commande, CommandeDb, commandeFromDb } from '../models/commande.model';

// Stats globales pour le dashboard admin
export interface AdminStats {
  nbUsers: number;
  nbTransporteurs: number;
  nbCommandes: number;
  nbLivrees: number;
}

// Type pour une entrée du journal d'audit
export interface AuditLogEntry {
  id: number;
  admin_id: string;
  action: string;
  cible_type: string;
  cible_id: string;
  raison: string;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private supabase = inject(SupabaseService);

  // Récupère les stats globales en une seule fois
  getStats(): Observable<AdminStats> {
    return forkJoin({
      users: this.countTable('profiles'),
      transporteurs: this.countTable('transporteurs'),
      commandes: this.countTable('commandes'),
      livrees: this.countLivrees(),
    }).pipe(
      map(({ users, transporteurs, commandes, livrees }) => ({
        nbUsers: users,
        nbTransporteurs: transporteurs,
        nbCommandes: commandes,
        nbLivrees: livrees,
      })),
    );
  }

  // Compte le nombre de lignes d'une table
  private countTable(table: string): Observable<number> {
    return defer(() =>
      this.supabase.client.from(table).select('*', { count: 'exact', head: true }),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
        return response.count ?? 0;
      }),
    );
  }

  // Compte les commandes avec statut = 'livree'
  private countLivrees(): Observable<number> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .select('*', { count: 'exact', head: true })
        .eq('statut', 'livree'),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
        return response.count ?? 0;
      }),
    );
  }

  // Type pour les users avec email (combine auth.users + profiles)
  // On stockera aussi l'email dans un champ ajouté au Profile

  // Récupère tous les profils (avec email récupéré séparément)
  getAllProfiles(): Observable<(Profile & { email: string })[]> {
    return defer(() =>
      this.supabase.client.from('profiles').select('*').order('created_at', { ascending: false }),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
        // L'email n'est pas dans profiles → on le mettra plus tard via une vue ou un join
        // Pour le moment : on renvoie sans email (chaîne vide)
        return (response.data ?? []).map((p) => ({ ...p, email: '' })) as (Profile & {
          email: string;
        })[];
      }),
    );
  }

  // Bannir un utilisateur
  banUser(userId: string, raison: string): Observable<void> {
    return defer(() =>
      this.supabase.client
        .from('profiles')
        .update({
          banni: true,
          banni_raison: raison,
          banni_le: new Date().toISOString(),
        })
        .eq('id', userId),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
      }),
    );
  }

  // Débannir un utilisateur
  unbanUser(userId: string): Observable<void> {
    return defer(() =>
      this.supabase.client
        .from('profiles')
        .update({
          banni: false,
          banni_raison: null,
          banni_le: null,
        })
        .eq('id', userId),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
      }),
    );
  }

  // Récupère TOUTES les commandes (admin uniquement)
  getAllCommandes(): Observable<Commande[]> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .select('*')
        .order('date_creation', { ascending: false }),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
        return (response.data as CommandeDb[]).map(commandeFromDb);
      }),
    );
  }

  // Enregistre une action admin dans audit_log
  logAction(
    adminId: string,
    action: string,
    cibleType: string,
    cibleId: string,
    raison: string,
  ): Observable<void> {
    return defer(() =>
      this.supabase.client.from('audit_log').insert({
        admin_id: adminId,
        action,
        cible_type: cibleType,
        cible_id: cibleId,
        raison,
      }),
    ).pipe(
      map((response) => {
        if (response.error) throw new Error(response.error.message);
      }),
    );
  }


    // Récupère les entrées du journal d'audit (les plus récentes en premier)
  getAuditLog(): Observable<AuditLogEntry[]> {
    return defer(() =>
      this.supabase.client
        .from('audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100)
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return (response.data ?? []) as AuditLogEntry[];
      })
    );
  }
}
