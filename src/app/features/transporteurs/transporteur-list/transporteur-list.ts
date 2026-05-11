import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Transporteur } from '../../../core/models/transporteur.model';
import { TransporteurService } from '../../../core/services/transporteur';

type FiltreDispo = 'tous' | 'disponible' | 'occupe';
type Tri = 'note' | 'prix-asc' | 'prix-desc';

@Component({
  selector: 'app-transporteur-list',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './transporteur-list.html',
  styleUrl: './transporteur-list.scss',
})
export class TransporteurList implements OnInit {

  private service = inject(TransporteurService);

  // États
  recherche = signal('');
  destinationFiltre = signal('tous');
  dispoFiltre = signal<FiltreDispo>('tous');
  triFiltre = signal<Tri>('note');

  transporteurs = signal<Transporteur[]>([]);
  chargement = signal(true);
  erreur = signal<string | null>(null);


  // Liste des destinations uniques (pour le filtre dropdown)
  destinationsUniques = computed(() => {
    const set = new Set<string>();
    this.transporteurs().forEach(t => t.destinations.forEach(d => set.add(d)));
    return Array.from(set).sort();
  });


  // Liste filtrée et triée
  transporteursFiltres = computed(() => {
    const motCle = this.recherche().trim().toLowerCase();
    const dest = this.destinationFiltre();
    const dispo = this.dispoFiltre();
    const tri = this.triFiltre();

    let liste = [...this.transporteurs()];

    // Filtre recherche texte
    if (motCle) {
      liste = liste.filter(t =>
        t.destinations.some(d => d.toLowerCase().includes(motCle)) ||
        t.nom.toLowerCase().includes(motCle)
      );
    }

    // Filtre destination
    if (dest !== 'tous') {
      liste = liste.filter(t => t.destinations.includes(dest));
    }

    // Filtre disponibilité
    if (dispo === 'disponible')   liste = liste.filter(t => t.disponible);
    else if (dispo === 'occupe')  liste = liste.filter(t => !t.disponible);

    // Tri
    if (tri === 'note')           liste.sort((a, b) => b.noteEtoiles - a.noteEtoiles);
    else if (tri === 'prix-asc')  liste.sort((a, b) => a.prixDepart - b.prixDepart);
    else if (tri === 'prix-desc') liste.sort((a, b) => b.prixDepart - a.prixDepart);

    return liste;
  });


  ngOnInit(): void {
    this.chargerTransporteurs();
  }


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


  // Génère 1 lettre pour le logo placeholder
  initiale(nom: string): string {
    return nom.charAt(0).toUpperCase();
  }
}
