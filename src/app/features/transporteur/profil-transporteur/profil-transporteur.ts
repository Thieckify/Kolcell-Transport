import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MesCommandesService } from '../../../core/services/mes-commandes';
import { TransporteurService } from '../../../core/services/transporteur';
import { Transporteur } from '../../../core/models/transporteur.model';

@Component({
  selector: 'app-profil-transporteur',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profil-transporteur.html',
  styleUrl: './profil-transporteur.scss'
})
export class ProfilTransporteur implements OnInit {

  // Injections
  private fb = inject(FormBuilder);
  private mesCommandesService = inject(MesCommandesService);
  private transporteurService = inject(TransporteurService);

  // États (signals)
  maFiche = signal<Transporteur | null>(null);
  chargement = signal(true);
  enregistrement = signal(false);
  messageSucces = signal('');
  messageErreur = signal('');

  // Liste fixe des villes proposées (pour les checkboxes)
  villesProposees = [
    'Dakar', 'Thiès', 'Saint-Louis', 'Mbour', 'Kaolack',
    'Ziguinchor', 'Touba', 'Diourbel', 'Louga', 'Matam',
    'Kolda', 'Kaffrine', 'Sédhiou', 'Tambacounda'
  ];

  // Set des destinations actuellement cochées
  destinationsCochees = signal<Set<string>>(new Set());

    // Formulaire (les champs modifiables uniquement)
  profilForm = this.fb.group({
    description: ['', [Validators.required, Validators.minLength(20)]],
    prixDepart: [3000, [Validators.required, Validators.min(1000)]],
    imageUrl:   [''],
    telephone:  ['', [Validators.required, Validators.pattern(/^\+?[0-9 ]{8,}$/)]],
    disponible: [true]
  });

  // Raccourci pour accéder aux contrôles dans le HTML
  get f() {
    return this.profilForm.controls;
  }

    ngOnInit(): void {
    this.mesCommandesService.chargerPourTransporteur().subscribe({
      next: ({ fiche }) => {
        if (!fiche) {
          this.chargement.set(false);
          return;
        }

        // Stocke la fiche pour pouvoir la mettre à jour plus tard
        this.maFiche.set(fiche);

        // Préremplit le formulaire avec les valeurs actuelles
        this.profilForm.patchValue({
          description: fiche.description,
          prixDepart:  fiche.prixDepart,
          imageUrl:    fiche.imageUrl,
          telephone:   fiche.telephone,
          disponible:  fiche.disponible
        });

        // Préremplit les destinations cochées
        this.destinationsCochees.set(new Set(fiche.destinations));

        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }


  // Coche/décoche une ville (clone le Set pour la réactivité du signal)
  toggleDestination(ville: string): void {
    const set = new Set(this.destinationsCochees());
    if (set.has(ville)) {
      set.delete(ville);
    } else {
      set.add(ville);
    }
    this.destinationsCochees.set(set);
  }

  // Utilisé dans le HTML pour savoir si une case doit être cochée
  estCochee(ville: string): boolean {
    return this.destinationsCochees().has(ville);
  }

    onSubmit(): void {
    const fiche = this.maFiche();
    if (!fiche) return;

    // Validation : formulaire + au moins une destination
    const destinations = Array.from(this.destinationsCochees());
    if (this.profilForm.invalid || destinations.length === 0) {
      this.profilForm.markAllAsTouched();
      if (destinations.length === 0) {
        this.messageErreur.set('❌ Sélectionnez au moins une destination.');
      }
      return;
    }

    this.enregistrement.set(true);
    this.messageSucces.set('');
    this.messageErreur.set('');

    const v = this.profilForm.value;

    // Objet partiel (Partial<Transporteur>) avec seulement les champs modifiables
    const changes = {
      description: v.description!,
      prixDepart:  v.prixDepart!,
      imageUrl:    v.imageUrl ||
        `https://placehold.co/600x400/2563eb/white?text=${encodeURIComponent(fiche.nom)}`,
      telephone:   v.telephone!,
      disponible:  v.disponible!,
      destinations: destinations
    };

    // Appel API
    this.transporteurService.update(fiche.id, changes).subscribe({
      next: (ficheMaj) => {
        this.maFiche.set(ficheMaj);            // met à jour localement
        this.messageSucces.set('✅ Profil mis à jour avec succès.');
        this.enregistrement.set(false);
      },
      error: (err) => {
        console.error('Erreur update profil:', err);
        this.messageErreur.set('❌ Erreur lors de l\'enregistrement.');
        this.enregistrement.set(false);
      }
    });
  }
}