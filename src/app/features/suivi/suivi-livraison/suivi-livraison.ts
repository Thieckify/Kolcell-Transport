import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Commande, StatutCommande } from '../../../core/models/commande.model';
import { CommandeService } from '../../../core/services/commande';

@Component({
  selector: 'app-suivi-livraison',
  imports: [CommonModule, FormsModule],
  templateUrl: './suivi-livraison.html',
  styleUrl: './suivi-livraison.scss'
})
export class SuiviLivraison implements OnInit {

  private service = inject(CommandeService);

  // Tous nos états sont des signals
  filtreStatut = signal<'tous' | StatutCommande>('tous');
  commandes = signal<Commande[]>([]);
  chargement = signal(true);
  erreur = signal<string | null>(null);


  // COMPUTED — recalcule la liste filtrée si 'filtreStatut' OU 'commandes' change
  commandesFiltrees = computed(() => {
    const filtre = this.filtreStatut();
    const liste = this.commandes();

    if (filtre === 'tous') return liste;
    return liste.filter(c => c.statut === filtre);
  });


  ngOnInit(): void {
    this.chargerCommandes();
  }


  chargerCommandes(): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.service.getAll().subscribe({
      next: (data) => {
        this.commandes.set(data);
        this.chargement.set(false);
      },
      error: (err) => {
        console.error('Erreur chargement commandes:', err);
        this.erreur.set('Impossible de charger les commandes.');
        this.chargement.set(false);
      }
    });
  }


  // Libellé français pour un statut
  libelleStatut(statut: StatutCommande): string {
    const libelles = {
      en_attente: 'En attente',
      acceptee:   'Acceptée',
      en_route:   'En route',
      livree:     'Livrée',
      annulee:    'Annulée'
    };
    return libelles[statut];
  }


  // Emoji pour un statut
  iconeStatut(statut: StatutCommande): string {
    const icones = {
      en_attente: '⏳',
      acceptee:   '👍',
      en_route:   '🚚',
      livree:     '✅',
      annulee:    '❌'
    };
    return icones[statut];
  }


  // Compte les commandes pour un statut donné (utilisé dans les boutons filtre)
  compterParStatut(statut: StatutCommande | 'tous'): number {
    const liste = this.commandes();
    if (statut === 'tous') return liste.length;
    return liste.filter(c => c.statut === statut).length;
  }
}