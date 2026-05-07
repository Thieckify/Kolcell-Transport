import { Injectable, inject } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { SupabaseService } from './supabase';
import {
  Commande,
  CommandeDb,
  StatutCommande,
  commandeFromDb,
  commandeToDb
} from '../models/commande.model';

@Injectable({ providedIn: 'root' })
export class CommandeService {

  // Injection du service Supabase (connexion partagée)
  private supabase = inject(SupabaseService);


  // GET ALL — Lister toutes les commandes (triées par date la plus récente)
  getAll(): Observable<Commande[]> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .select('*')
        .order('date_creation', { ascending: false })
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return (response.data as CommandeDb[]).map(commandeFromDb);
      })
    );
  }


  // GET BY ID — Récupérer une commande précise
  getById(id: number): Observable<Commande> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .select('*')
        .eq('id', id)
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return commandeFromDb(response.data as CommandeDb);
      })
    );
  }


  // CREATE — Créer une nouvelle commande
  // Omit<...> = toutes les propriétés SAUF id et dateCreation (générées par la DB)
  create(commande: Omit<Commande, 'id' | 'dateCreation'>): Observable<Commande> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .insert(commandeToDb(commande))
        .select()
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return commandeFromDb(response.data as CommandeDb);
      })
    );
  }


  // UPDATE STATUT — Changer uniquement le statut (en_route, livree, annulee...)
  updateStatut(id: number, statut: StatutCommande): Observable<Commande> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .update({ statut })
        .eq('id', id)
        .select()
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return commandeFromDb(response.data as CommandeDb);
      })
    );
  }


  // DELETE — Supprimer une commande
  delete(id: number): Observable<void> {
    return defer(() =>
      this.supabase.client
        .from('commandes')
        .delete()
        .eq('id', id)
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
      })
    );
  }
}
