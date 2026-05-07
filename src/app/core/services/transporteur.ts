import { Injectable, inject } from '@angular/core';
import { from, map, Observable } from 'rxjs';
import { SupabaseService } from './supabase';
import {
  Transporteur,
  TransporteurDb,
  transporteurFromDb,
  transporteurToDb
} from '../models/transporteur.model';

@Injectable({ providedIn: 'root' })
export class TransporteurService {

  // Injection du service Supabase (création d'une seule connexion partagée)
  private supabase = inject(SupabaseService);

  
  // GET ALL — Lister tous les transporteurs
  
  getAll(): Observable<Transporteur[]> {
    // 1. supabase.client.from('table').select('*') = équivalent SQL "SELECT * FROM transporteurs"
    // 2. Ça renvoie une PROMISE → on la convertit en OBSERVABLE avec from()
    // 3. On utilise map() pour transformer la réponse Supabase en notre format
    return from(
      this.supabase.client
        .from('transporteurs')
        .select('*')
        .order('nom')   // tri alphabétique
    ).pipe(
      map(response => {
        // Supabase renvoie { data, error } → on gère l'erreur
        if (response.error) {
          throw new Error(response.error.message);
        }
        // On convertit chaque ligne DB → format App
        return (response.data as TransporteurDb[]).map(transporteurFromDb);
      })
    );
  }

  
  // GET BY ID — Récupérer un transporteur précis
  
  getById(id: number): Observable<Transporteur> {
    return from(
      this.supabase.client
        .from('transporteurs')
        .select('*')
        .eq('id', id)        // équivalent SQL "WHERE id = ?"
        .single()            // s'attend à UNE SEULE ligne
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return transporteurFromDb(response.data as TransporteurDb);
      })
    );
  }

  
  // CREATE — Créer un nouveau transporteur (admin uniquement)
  
  create(transporteur: Omit<Transporteur, 'id'>): Observable<Transporteur> {
    return from(
      this.supabase.client
        .from('transporteurs')
        .insert(transporteurToDb(transporteur))
        .select()
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return transporteurFromDb(response.data as TransporteurDb);
      })
    );
  }

  
  // UPDATE — Modifier un transporteur (admin uniquement)
  
  update(id: number, changes: Partial<Transporteur>): Observable<Transporteur> {
    return from(
      this.supabase.client
        .from('transporteurs')
        .update(transporteurToDb(changes))
        .eq('id', id)
        .select()
        .single()
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        return transporteurFromDb(response.data as TransporteurDb);
      })
    );
  }

  
  // DELETE — Supprimer un transporteur (admin uniquement)
  
  delete(id: number): Observable<void> {
    return from(
      this.supabase.client
        .from('transporteurs')
        .delete()
        .eq('id', id)
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
      })
    );
  }
}