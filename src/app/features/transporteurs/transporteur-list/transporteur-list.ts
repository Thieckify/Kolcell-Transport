import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Transporteur } from '../../../core/models/transporteur.model';
import { TransporteurService } from '../../../core/services/transporteur';

@Component({
  selector: 'app-transporteur-list',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './transporteur-list.html',
  styleUrl: './transporteur-list.scss',
})
export class TransporteurList implements OnInit {

  // Injection du service qui parle à Supabase
  private service = inject(TransporteurService);

  // États du composant — tous des SIGNALS car Angular 21 est en mode zoneless
  // (sans signal, l'UI ne se met pas à jour quand la valeur change)
  recherche = signal('');
  transporteurs = signal<Transporteur[]>([]);
  chargement = signal(true);
  erreur = signal<string | null>(null);


  // COMPUTED — recalcule la liste filtrée dès que 'recherche' OU 'transporteurs' change
  transporteursFiltres = computed(() => {
    const motCle = this.recherche().trim().toLowerCase();
    const liste = this.transporteurs();

    if (!motCle) return liste;

    return liste.filter(
      (t) =>
        t.destinations.some((dest) => dest.toLowerCase().includes(motCle)) ||
        t.nom.toLowerCase().includes(motCle),
    );
  });


  // ngOnInit — appelé une fois quand le composant est prêt → on lance l'appel API
  ngOnInit(): void {
    this.chargerTransporteurs();
  }


  // Méthode séparée pour pouvoir relancer le chargement (bouton "Réessayer")
  chargerTransporteurs(): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.service.getAll().subscribe({
      next: (data) => {
        this.transporteurs.set(data);
        this.chargement.set(false);
      },
      error: (err) => {
        console.error('Erreur chargement transporteurs:', err);
        this.erreur.set('Impossible de charger les transporteurs.');
        this.chargement.set(false);
      },
    });
  }
}
