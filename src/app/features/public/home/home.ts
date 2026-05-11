import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { TransporteurService } from '../../../core/services/transporteur';
import { Transporteur } from '../../../core/models/transporteur.model';
import { VILLES_SENEGAL } from '../../../core/data/villes-senegal';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit, AfterViewInit {

  private transporteurService = inject(TransporteurService);

  // Les 3 premiers transporteurs pour la vitrine
  vitrine = signal<Transporteur[]>([]);


  ngOnInit(): void {
    this.transporteurService.getAll().subscribe({
      next: (data) => {
        this.vitrine.set(data.slice(0, 3));
      }
    });
  }


  // Initialise la mini-carte du mockup hero (non interactive, juste illustrative)
  ngAfterViewInit(): void {
    setTimeout(() => this.initMiniMap(), 0);
  }


  private initMiniMap(): void {
    const el = document.getElementById('hero-mini-map');
    if (!el) return;

    const dakar = VILLES_SENEGAL['Dakar'];
    const stLouis = VILLES_SENEGAL['Saint-Louis'];

    // Map non-interactive : zoom/drag désactivés (juste pour la déco)
    const map = L.map('hero-mini-map', {
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      attributionControl: false
    }).setView([15.3, -16.9], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18
    }).addTo(map);

    L.marker([dakar.lat, dakar.lng]).addTo(map);
    L.marker([stLouis.lat, stLouis.lng]).addTo(map);

    L.polyline(
      [[dakar.lat, dakar.lng], [stLouis.lat, stLouis.lng]],
      { color: '#15803d', weight: 4, dashArray: '8, 8' }
    ).addTo(map);

    map.fitBounds(
      [[dakar.lat, dakar.lng], [stLouis.lat, stLouis.lng]],
      { padding: [30, 30] }
    );
  }
}
