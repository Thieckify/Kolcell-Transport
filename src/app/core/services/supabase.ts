import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'  // Singleton : une seule instance dans toute l'app
})
export class SupabaseService {

  // Le client Supabase qu'on utilisera partout
  // readonly = ne peut pas être modifié après initialisation
  readonly client: SupabaseClient;

  constructor() {
    // createClient = fonction de @supabase/supabase-js qui crée la connexion
    this.client = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );
  }
}