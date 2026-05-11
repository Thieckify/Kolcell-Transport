import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TransporteurService } from '../../../core/services/transporteur';
import { Transporteur } from '../../../core/models/transporteur.model';

@Component({
  selector: 'app-transporteurs-admin',
  imports: [CommonModule, RouterLink],
  templateUrl: './transporteurs-admin.html',
  styleUrl: './transporteurs-admin.scss'
})
export class TransporteursAdmin implements OnInit {

  private transporteurService = inject(TransporteurService);

  // États
  transporteurs = signal<Transporteur[]>([]);
  chargement = signal(true);
  actionEnCours = signal<number | null>(null);


  ngOnInit(): void {
    this.charger();
  }


  charger(): void {
    this.chargement.set(true);
    this.transporteurService.getAll().subscribe({
      next: (data) => {
        this.transporteurs.set(data);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }


  // Bascule la dispo (true ↔ false)
  toggleDisponibilite(t: Transporteur): void {
    this.actionEnCours.set(t.id);

    this.transporteurService.update(t.id, { disponible: !t.disponible }).subscribe({
      next: (maj) => {
        const liste = this.transporteurs().map(x => x.id === maj.id ? maj : x);
        this.transporteurs.set(liste);
        this.actionEnCours.set(null);
      },
      error: () => {
        this.actionEnCours.set(null);
        alert('Erreur lors du changement de disponibilité.');
      }
    });
  }


  // Supprimer (avec confirmation forte)
  supprimer(t: Transporteur): void {
    const ok = confirm(
      `⚠️ Supprimer définitivement "${t.nom}" ?\n\n` +
      `Cette action est irréversible et n'affecte pas les commandes existantes.`
    );
    if (!ok) return;

    this.actionEnCours.set(t.id);

    this.transporteurService.delete(t.id).subscribe({
      next: () => {
        const liste = this.transporteurs().filter(x => x.id !== t.id);
        this.transporteurs.set(liste);
        this.actionEnCours.set(null);
      },
      error: () => {
        this.actionEnCours.set(null);
        alert('Erreur lors de la suppression.');
      }
    });
  }
}