import { Component, OnInit, AfterViewInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { AuthService } from '../../../core/services/auth';
import { MesCommandesService } from '../../../core/services/mes-commandes';
import { Commande } from '../../../core/models/commande.model';
import { Transporteur } from '../../../core/models/transporteur.model';

// Enregistre les composants Chart.js (obligatoire)
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-transporteur',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-transporteur.html',
  styleUrl: './dashboard-transporteur.scss'
})
export class DashboardTransporteur implements OnInit {

  authService = inject(AuthService);
  private mesCommandesService = inject(MesCommandesService);

  commandes = signal<Commande[]>([]);
  maFicheTransporteur = signal<Transporteur | null>(null);
  chargement = signal(true);

  // Références aux charts (pour pouvoir les détruire)
  private chartBarres: Chart | null = null;
  private chartDonut: Chart | null = null;


  // KPIs basiques
  nbDemandes = computed(() =>
    this.commandes().filter(c => c.statut === 'en_attente').length
  );

  nbEnCours = computed(() =>
    this.commandes().filter(c => c.statut === 'acceptee' || c.statut === 'en_route').length
  );

  nbLivrees = computed(() =>
    this.commandes().filter(c => c.statut === 'livree').length
  );

  // KPIs avancés
  caTotal = computed(() => {
    const prix = this.maFicheTransporteur()?.prixDepart ?? 0;
    return this.nbLivrees() * prix;
  });

  tauxAcceptation = computed(() => {
    const total = this.commandes().length;
    if (total === 0) return 0;
    const acceptees = this.commandes().filter(
      c => c.statut === 'acceptee' || c.statut === 'en_route' || c.statut === 'livree'
    ).length;
    return Math.round((acceptees / total) * 100);
  });


  constructor() {
    // Dessine les graphiques quand les commandes changent
    effect(() => {
      const list = this.commandes();
      if (list.length > 0) {
        setTimeout(() => this.dessinerGraphiques(list), 0);
      }
    });
  }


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


  private dessinerGraphiques(commandes: Commande[]): void {
    this.dessinerBarres(commandes);
    this.dessinerDonut(commandes);
  }


  // Graphique en barres : commandes par jour sur les 30 derniers jours
  private dessinerBarres(commandes: Commande[]): void {
    const canvas = document.getElementById('chart-barres') as HTMLCanvasElement;
    if (!canvas) return;

    // Détruit l'ancien graphique si déjà créé
    if (this.chartBarres) this.chartBarres.destroy();

    // Génère les 30 derniers jours
    const aujourdhui = new Date();
    const labels: string[] = [];
    const data: number[] = [];

    for (let i = 29; i >= 0; i--) {
      const date = new Date(aujourdhui);
      date.setDate(date.getDate() - i);
      const jour = date.toISOString().slice(0, 10);
      labels.push(date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }));

      const count = commandes.filter(c => c.dateCreation.startsWith(jour)).length;
      data.push(count);
    }

    this.chartBarres = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Commandes reçues',
          data,
          backgroundColor: 'rgba(21, 128, 61, 0.85)',
          hoverBackgroundColor: '#15803d',
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } }
        }
      }
    });
  }


  // Graphique donut : répartition par statut
  private dessinerDonut(commandes: Commande[]): void {
    const canvas = document.getElementById('chart-donut') as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chartDonut) this.chartDonut.destroy();

    const stats = {
      en_attente: commandes.filter(c => c.statut === 'en_attente').length,
      acceptee:   commandes.filter(c => c.statut === 'acceptee').length,
      en_route:   commandes.filter(c => c.statut === 'en_route').length,
      livree:     commandes.filter(c => c.statut === 'livree').length,
      annulee:    commandes.filter(c => c.statut === 'annulee').length
    };

    this.chartDonut = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['En attente', 'Acceptées', 'En route', 'Livrées', 'Annulées'],
        datasets: [{
          data: [stats.en_attente, stats.acceptee, stats.en_route, stats.livree, stats.annulee],
          backgroundColor: ['#f59e0b', '#0284c7', '#7c3aed', '#16a34a', '#dc2626']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }
}