import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { MesCommandesService } from '../../../core/services/mes-commandes';
import { CommandeService } from '../../../core/services/commande';
import { Commande } from '../../../core/models/commande.model';
import { Transporteur } from '../../../core/models/transporteur.model';

@Component({
  selector: 'app-demandes-transporteur',
  imports: [CommonModule, RouterLink],
  templateUrl: './demandes-transporteur.html',
  styleUrl: './demandes-transporteur.scss'
})
export class DemandesTransporteur implements OnInit {

  // Injections
  private authService = inject(AuthService);
  private mesCommandesService = inject(MesCommandesService);
  private commandeService = inject(CommandeService);

  // États (signals)
  commandes = signal<Commande[]>([]);
  maFiche = signal<Transporteur | null>(null);
  chargement = signal(true);
  actionEnCours = signal<number | null>(null);

  // Computed : seulement les commandes 'en_attente'
  demandesEnAttente = computed(() =>
    this.commandes().filter(c => c.statut === 'en_attente')
  );


  // Charge ma fiche + mes commandes via le service métier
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


  // Accepter une commande → statut passe à 'acceptee'
  accepter(commande: Commande): void {
    this.changerStatut(commande, 'acceptee');
  }

  // Refuser une commande → statut passe à 'annulee'
  refuser(commande: Commande): void {
    this.changerStatut(commande, 'annulee');
  }


  // Méthode privée commune (évite la duplication)
  private changerStatut(commande: Commande, nouveauStatut: 'acceptee' | 'annulee'): void {
    this.actionEnCours.set(commande.id);

    this.commandeService.updateStatut(commande.id, nouveauStatut).subscribe({
      next: (commandeMaj) => {
        // Met à jour la commande localement (sans recharger toute la liste)
        const liste = this.commandes().map(c =>
          c.id === commandeMaj.id ? commandeMaj : c
        );
        this.commandes.set(liste);
        this.actionEnCours.set(null);
      },
      error: (err) => {
        console.error('Erreur changement statut:', err);
        this.actionEnCours.set(null);
        alert('Erreur lors de l\'opération. Réessayez.');
      }
    });
  }
}
