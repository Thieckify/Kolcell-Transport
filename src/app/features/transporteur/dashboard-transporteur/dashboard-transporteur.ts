import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { MesCommandesService } from '../../../core/services/mes-commandes';
import { Commande } from '../../../core/models/commande.model';
import { Transporteur } from '../../../core/models/transporteur.model';

@Component({
  selector: 'app-dashboard-transporteur',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-transporteur.html',
  styleUrl: './dashboard-transporteur.scss'
})
export class DashboardTransporteur implements OnInit {

  // public car utilisé dans le HTML (nom du user)
  authService = inject(AuthService);

  // Service métier qui charge "mes commandes" + "ma fiche société"
  private mesCommandesService = inject(MesCommandesService);

  // États (signals)
  commandes = signal<Commande[]>([]);
  maFicheTransporteur = signal<Transporteur | null>(null);
  chargement = signal(true);


  // KPIs calculés automatiquement quand 'commandes' change
  nbDemandes = computed(() =>
    this.commandes().filter(c => c.statut === 'en_attente').length
  );

  nbEnCours = computed(() =>
    this.commandes().filter(c =>
      c.statut === 'acceptee' || c.statut === 'en_route'
    ).length
  );

  nbLivrees = computed(() =>
    this.commandes().filter(c => c.statut === 'livree').length
  );


  // Charge ma fiche + mes commandes via le service métier
  ngOnInit(): void {
    this.mesCommandesService.chargerPourTransporteur().subscribe({
      next: ({ fiche, commandes }) => {
        this.maFicheTransporteur.set(fiche);
        this.commandes.set(commandes);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }
}
