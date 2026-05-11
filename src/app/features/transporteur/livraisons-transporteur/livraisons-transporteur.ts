import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MesCommandesService } from '../../../core/services/mes-commandes';
import { CommandeService } from '../../../core/services/commande';
import { Commande } from '../../../core/models/commande.model';
import { Transporteur } from '../../../core/models/transporteur.model';
import { NotificationService } from '../../../core/services/notification';

@Component({
  selector: 'app-livraisons-transporteur',
  imports: [CommonModule, RouterLink],
  templateUrl: './livraisons-transporteur.html',
  styleUrl: './livraisons-transporteur.scss'
})
export class LivraisonsTransporteur implements OnInit {

  // Injections
  private mesCommandesService = inject(MesCommandesService);
  private commandeService = inject(CommandeService);
  private notificationService = inject(NotificationService);

  // États (signals)
  commandes = signal<Commande[]>([]);
  maFiche = signal<Transporteur | null>(null);
  chargement = signal(true);
  actionEnCours = signal<number | null>(null);

  // Onglet sélectionné (par défaut : actives)
  ongletActif = signal<'actives' | 'historique'>('actives');


  // Commandes en cours de traitement (acceptee + en_route)
  livraisonsActives = computed(() =>
    this.commandes().filter(c =>
      c.statut === 'acceptee' || c.statut === 'en_route'
    )
  );

  // Commandes terminées (livrees + annulees)
  historique = computed(() =>
    this.commandes().filter(c =>
      c.statut === 'livree' || c.statut === 'annulee'
    )
  );


  // Charge ma fiche + mes commandes
  ngOnInit(): void {
    this.mesCommandesService.chargerPourTransporteur().subscribe({
      next: ({ fiche, commandes }) => {
        this.maFiche.set(fiche);
        this.commandes.set(commandes);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }


  // Marquer "Je pars" → statut passe à 'en_route'
  marquerEnRoute(commande: Commande): void {
    this.changerStatut(commande, 'en_route');
  }

  // Marquer "Livrée" → statut passe à 'livree'
  marquerLivree(commande: Commande): void {
    this.changerStatut(commande, 'livree');
  }


  // Méthode commune pour changer le statut
  private changerStatut(commande: Commande, nouveauStatut: 'en_route' | 'livree'): void {
    this.actionEnCours.set(commande.id);

    this.commandeService.updateStatut(commande.id, nouveauStatut).subscribe({
            next: (commandeMaj) => {
        const liste = this.commandes().map(c =>
          c.id === commandeMaj.id ? commandeMaj : c
        );
        this.commandes.set(liste);
        this.actionEnCours.set(null);

        // Notif au client
        if (commandeMaj.clientId) {
          const config = nouveauStatut === 'en_route'
            ? { type: 'commande_en_route', titre: '🚚 Votre colis est en route', emoji: 'est en route' }
            : { type: 'commande_livree',  titre: '✅ Commande livrée',           emoji: 'a été livrée' };

          this.notificationService.create(
            commandeMaj.clientId,
            config.type,
            config.titre,
            `Votre commande #${commandeMaj.id} ${config.emoji}.`,
            '/mes-commandes'
          ).subscribe();
        }
      },
      error: (err) => {
        console.error('Erreur changement statut:', err);
        this.actionEnCours.set(null);
        alert('Erreur lors de l\'opération. Réessayez.');
      }
    });
  }
}