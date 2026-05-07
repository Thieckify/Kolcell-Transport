import { Injectable, inject } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { AuthService } from './auth';
import { CommandeService } from './commande';
import { TransporteurService } from './transporteur';
import { Commande } from '../models/commande.model';
import { Transporteur } from '../models/transporteur.model';

@Injectable({ providedIn: 'root' })
export class MesCommandesService {

  private authService = inject(AuthService);
  private commandeService = inject(CommandeService);
  private transporteurService = inject(TransporteurService);


  // Pour un transporteur : renvoie sa fiche + ses commandes filtrées
  chargerPourTransporteur(): Observable<{
    fiche: Transporteur | null;
    commandes: Commande[];
  }> {
    const userId = this.authService.currentUser()?.id;

    // forkJoin = exécute les 2 appels en parallèle
    return forkJoin({
      transporteurs: this.transporteurService.getAll(),
      commandes: this.commandeService.getAll()
    }).pipe(
      map(({ transporteurs, commandes }) => {
        // Trouve ma fiche (si userId existe)
        const fiche = userId
          ? transporteurs.find(t => t.userId === userId) ?? null
          : null;

        // Filtre les commandes destinées à ma société
        const miennes = fiche
          ? commandes.filter(c => c.transporteurNom === fiche.nom)
          : [];

        return { fiche, commandes: miennes };
      })
    );
  }


  // Pour un client : renvoie ses commandes (par client_id)
  chargerPourClient(): Observable<Commande[]> {
    const userId = this.authService.currentUser()?.id;

    return this.commandeService.getAll().pipe(
      map(commandes =>
        userId ? commandes.filter(c => c.clientId === userId) : []
      )
    );
  }
}