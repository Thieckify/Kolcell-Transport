import { Injectable, inject } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { SupabaseService } from './supabase';
import {
  Notation,
  NotationDb,
  notationFromDb
} from '../models/notation.model';

@Injectable({ providedIn: 'root' })
export class NotationService {

  private supabase = inject(SupabaseService);


  // Crée une notation (le trigger SQL met à jour la note moyenne du transporteur)
  create(
    commandeId: number,
    transporteurId: number,
    clientId: string,
    etoiles: number,
    commentaire: string
  ): Observable<Notation> {
    return defer(() =>
      this.supabase.client
        .from('notations')
        .insert({
          commande_id: commandeId,
          transporteur_id: transporteurId,
          client_id: clientId,
          etoiles,
          commentaire: commentaire || null
        })
        .select()
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return notationFromDb(response.data as NotationDb);
      })
    );
  }


  // Récupère la notation d'une commande (s'il y en a une)
  getByCommande(commandeId: number): Observable<Notation | null> {
    return defer(() =>
      this.supabase.client
        .from('notations')
        .select('*')
        .eq('commande_id', commandeId)
        .maybeSingle()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return response.data ? notationFromDb(response.data as NotationDb) : null;
      })
    );
  }


  // Récupère toutes les notations d'un transporteur
  getByTransporteur(transporteurId: number): Observable<Notation[]> {
    return defer(() =>
      this.supabase.client
        .from('notations')
        .select('*')
        .eq('transporteur_id', transporteurId)
        .order('created_at', { ascending: false })
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return (response.data ?? []).map(d => notationFromDb(d as NotationDb));
      })
    );
  }
}