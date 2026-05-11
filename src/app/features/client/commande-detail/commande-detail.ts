import { Component, OnInit, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { CommandeService } from '../../../core/services/commande';
import { Commande } from '../../../core/models/commande.model';
import { VILLES_SENEGAL } from '../../../core/data/villes-senegal';

@Component({
  selector: 'app-commande-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './commande-detail.html',
  styleUrl: './commande-detail.scss'
})
export class CommandeDetail implements OnInit {

  // Injections
  private route = inject(ActivatedRoute);
  private commandeService = inject(CommandeService);

  // États
  commande = signal<Commande | null>(null);
  chargement = signal(true);
  erreur = signal<string | null>(null);

  // Référence à la carte Leaflet
  private map: L.Map | null = null;


  constructor() {
    // Quand la commande arrive, on initialise la carte (après le rendu DOM)
    effect(() => {
      const cmd = this.commande();
      if (cmd) {
        // setTimeout(0) = attend le prochain tick pour que la div #map soit dans le DOM
        setTimeout(() => this.initialiserCarte(cmd), 0);
      }
    });
  }


  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.erreur.set('Identifiant invalide.');
      this.chargement.set(false);
      return;
    }

    this.commandeService.getById(id).subscribe({
      next: (cmd) => {
        this.commande.set(cmd);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Commande introuvable.');
        this.chargement.set(false);
      }
    });
  }


  // Crée la carte + dessine le trajet (1 seule fois)
  private initialiserCarte(cmd: Commande): void {
    if (this.map) return;                       // déjà initialisée

    const mapElement = document.getElementById('map');
    if (!mapElement) return;                    // div pas encore dans le DOM

    this.map = L.map('map').setView([14.5, -15.5], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(this.map);

    this.dessinerTrajet(cmd);
  }


  // Place 2 marqueurs + une ligne entre les villes
  private dessinerTrajet(cmd: Commande): void {
    if (!this.map) return;

    const depart = VILLES_SENEGAL[cmd.villeDepart];
    const arrivee = VILLES_SENEGAL[cmd.villeArrivee];

    if (!depart || !arrivee) return;

    // Marqueur départ
    L.marker([depart.lat, depart.lng])
      .addTo(this.map)
      .bindPopup(`<strong>📍 Départ</strong><br>${cmd.villeDepart}`)
      .openPopup();

    // Marqueur arrivée
    L.marker([arrivee.lat, arrivee.lng])
      .addTo(this.map)
      .bindPopup(`<strong>🏁 Arrivée</strong><br>${cmd.villeArrivee}`);

    // Ligne pointillée entre les 2 points
    L.polyline(
      [[depart.lat, depart.lng], [arrivee.lat, arrivee.lng]],
      { color: '#2563eb', weight: 4, dashArray: '10, 10' }
    ).addTo(this.map);

    // Zoom auto pour englober les 2 points
    this.map.fitBounds([
      [depart.lat, depart.lng],
      [arrivee.lat, arrivee.lng]
    ], { padding: [50, 50] });
  }
}
