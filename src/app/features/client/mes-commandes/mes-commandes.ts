import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MesCommandesService } from '../../../core/services/mes-commandes';
import { CommandeService } from '../../../core/services/commande';
import { Commande } from '../../../core/models/commande.model';
import { TransporteurService } from '../../../core/services/transporteur';
import { NotationService } from '../../../core/services/notation';
import { Transporteur } from '../../../core/models/transporteur.model';
import { NoterCommande } from '../noter-commande/noter-commande';
import { forkJoin } from 'rxjs';
import { NotificationService } from '../../../core/services/notification';

@Component({
  selector: 'app-mes-commandes',
  imports: [CommonModule, RouterLink, NoterCommande],
  templateUrl: './mes-commandes.html',
  styleUrl: './mes-commandes.scss',
})
export class MesCommandes implements OnInit {
  // Injections
  private mesCommandesService = inject(MesCommandesService);
  private commandeService = inject(CommandeService);
  private transporteurService = inject(TransporteurService);
  private notationService = inject(NotationService);
  private notificationService = inject(NotificationService);
  // Map nom → id de transporteur (pour passer l'id au modal)
  transporteursMap = signal<Map<string, number>>(new Map());

  // Set des IDs de commandes déjà notées
  commandesNotees = signal<Set<number>>(new Set());

  // Commande actuellement en cours de notation (null = modal fermée)
  commandeANoter = signal<{ commande: Commande; transporteurId: number } | null>(null);

  // États (signals)
  commandes = signal<Commande[]>([]);
  chargement = signal(true);
  actionEnCours = signal<number | null>(null);

  // Onglet sélectionné
  ongletActif = signal<'actives' | 'historique'>('actives');

  // Commandes en cours (en attente, acceptée, en route)
  commandesActives = computed(() =>
    this.commandes().filter(
      (c) => c.statut === 'en_attente' || c.statut === 'acceptee' || c.statut === 'en_route',
    ),
  );

  // Commandes terminées (livrées ou annulées)
  historique = computed(() =>
    this.commandes().filter((c) => c.statut === 'livree' || c.statut === 'annulee'),
  );

  // Charge mes commandes (filtrées par client_id côté service)
   ngOnInit(): void {
    // Charge en parallèle : commandes + transporteurs
    forkJoin({
      commandes: this.mesCommandesService.chargerPourClient(),
      transporteurs: this.transporteurService.getAll()
    }).subscribe({
      next: ({ commandes, transporteurs }) => {
        // Map nom → id pour retrouver facilement
        const map = new Map(transporteurs.map(t => [t.nom, t.id]));
        this.transporteursMap.set(map);

        this.commandes.set(commandes);
        this.chargement.set(false);

        // Charger les notations existantes (pour cacher le bouton "Noter")
        this.chargerNotations();
      },
      error: () => this.chargement.set(false)
    });
  }


  // Pour chaque commande livrée, vérifie si elle a déjà été notée
  private chargerNotations(): void {
    const commandesLivrees = this.commandes().filter(c => c.statut === 'livree');

    commandesLivrees.forEach(cmd => {
      this.notationService.getByCommande(cmd.id).subscribe({
        next: (notation) => {
          if (notation) {
            const set = new Set(this.commandesNotees());
            set.add(cmd.id);
            this.commandesNotees.set(set);
          }
        }
      });
    });
  }

  // Annule une commande (uniquement si en_attente)
  annuler(commande: Commande): void {
    // Sécurité métier : on ne peut annuler que si en_attente
    if (commande.statut !== 'en_attente') {
      return;
    }

    // Confirmation utilisateur (popup natif)
    const ok = confirm(`Annuler la commande #${commande.id} ?`);
    if (!ok) return;

    this.actionEnCours.set(commande.id);

    this.commandeService.updateStatut(commande.id, 'annulee').subscribe({
            next: (commandeMaj) => {
        const liste = this.commandes().map((c) => (c.id === commandeMaj.id ? commandeMaj : c));
        this.commandes.set(liste);
        this.actionEnCours.set(null);

        // Notif au transporteur ciblé
        const transporteurId = this.transporteursMap().get(commandeMaj.transporteurNom);
        if (transporteurId) {
          // Récupérer le user_id du transporteur (on a déjà toute la liste chargée)
          const transporteur = Array.from(this.transporteursMap().entries())
            .find(([nom, _]) => nom === commandeMaj.transporteurNom);

          // Note : on n'a que le map nom→id, pas le user_id du transporteur
          // → on enverra la notif différemment plus tard, ou on stocke aussi user_id dans le map
          // Pour l'instant on skip cette notif
        }
      },
      error: (err) => {
        console.error('Erreur annulation:', err);
        this.actionEnCours.set(null);
        alert("Erreur lors de l'annulation. Réessayez.");
      },
    });
  }


    // Ouvre le modal de notation
  ouvrirModalNotation(commande: Commande): void {
    const transporteurId = this.transporteursMap().get(commande.transporteurNom);
    if (!transporteurId) {
      alert('Transporteur introuvable.');
      return;
    }
    this.commandeANoter.set({ commande, transporteurId });
  }

  // Ferme le modal sans noter
  fermerModal(): void {
    this.commandeANoter.set(null);
  }

  // Appelée quand la note a été envoyée
  noteEnvoyee(): void {
    const cmd = this.commandeANoter()?.commande;
    if (cmd) {
      const set = new Set(this.commandesNotees());
      set.add(cmd.id);
      this.commandesNotees.set(set);
    }
    this.commandeANoter.set(null);
  }

  // Helper pour le HTML
  estDejaNotee(commandeId: number): boolean {
    return this.commandesNotees().has(commandeId);
  }
}
