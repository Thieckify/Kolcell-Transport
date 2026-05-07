import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Transporteur } from '../../../core/models/transporteur.model';
import { TransporteurService } from '../../../core/services/transporteur';

@Component({
  selector: 'app-transporteur-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './transporteur-detail.html',
  styleUrl: './transporteur-detail.scss'
})
export class TransporteurDetail implements OnInit {

  private route = inject(ActivatedRoute);
  private service = inject(TransporteurService);

  // États
  transporteur = signal<Transporteur | null>(null);
  chargement = signal(true);
  erreur = signal<string | null>(null);


  ngOnInit(): void {
    // paramMap émet à chaque changement d'URL
    // (ex: passage de /transporteurs/1 à /transporteurs/2)
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      const id = Number(idParam);

      // Sécurité : si l'id n'est pas un nombre valide
      if (!id || isNaN(id)) {
        this.erreur.set('Identifiant invalide.');
        this.chargement.set(false);
        return;
      }

      this.charger(id);
    });
  }


  charger(id: number): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.service.getById(id).subscribe({
      next: (data) => {
        this.transporteur.set(data);
        this.chargement.set(false);
      },
      error: (err) => {
        console.error('Erreur chargement transporteur:', err);
        this.erreur.set('Transporteur introuvable.');
        this.chargement.set(false);
      }
    });
  }
}