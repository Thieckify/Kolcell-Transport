import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NotationService } from '../../../core/services/notation';
import { AuthService } from '../../../core/services/auth';
import { Commande } from '../../../core/models/commande.model';
import { NotificationService } from '../../../core/services/notification';
import { TransporteurService } from '../../../core/services/transporteur';

@Component({
  selector: 'app-noter-commande',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './noter-commande.html',
  styleUrl: './noter-commande.scss',
})
export class NoterCommande {
  // INPUT : la commande à noter (vient du composant parent)
  @Input() commande!: Commande;
  @Input() transporteurId!: number;

  // OUTPUTS : événements émis vers le parent
  @Output() ferme = new EventEmitter<void>(); // utilisateur ferme la modal
  @Output() noteEnvoyee = new EventEmitter<void>(); // notation enregistrée

  // Injections
  private fb = inject(FormBuilder);
  private notationService = inject(NotationService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private transporteurService = inject(TransporteurService);

  // États
  envoiEnCours = signal(false);
  messageErreur = signal('');

  // Étoile actuellement survolée (pour preview)
  etoileSurvolee = signal(0);

  // Formulaire
  form = this.fb.group({
    etoiles: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
    commentaire: [''],
  });

  // Sélectionne une note (au clic sur une étoile)
  selectionnerEtoile(n: number): void {
    this.form.patchValue({ etoiles: n });
  }

  // Renvoie l'étoile à afficher (pleine ou vide)
  classeEtoile(n: number): string {
    const noteActuelle = this.etoileSurvolee() || this.form.value.etoiles || 0;
    return n <= noteActuelle ? 'etoile pleine' : 'etoile vide';
  }

  onSubmit(): void {
    const etoiles = this.form.value.etoiles ?? 0;
    if (etoiles < 1) {
      this.messageErreur.set('Veuillez sélectionner une note (1 à 5 étoiles).');
      return;
    }

    const clientId = this.authService.currentUser()?.id;
    if (!clientId) return;

    this.envoiEnCours.set(true);
    this.messageErreur.set('');

    this.notationService
      .create(
        this.commande.id,
        this.transporteurId,
        clientId,
        etoiles,
        this.form.value.commentaire ?? '',
      )
      .subscribe({
        next: () => {
          this.envoiEnCours.set(false);

          // Notif au transporteur (récupérer son user_id)
          this.transporteurService.getById(this.transporteurId).subscribe({
            next: (t) => {
              if (t.userId) {
                this.notificationService
                  .create(
                    t.userId,
                    'note_recue',
                    '⭐ Nouvelle évaluation reçue',
                    `${this.authService.currentProfile()?.nom} vous a attribué ${etoiles}/5 étoiles.`,
                    '/transporteur',
                  )
                  .subscribe();
              }
            },
          });

          this.noteEnvoyee.emit();
        },
        error: (err) => {
          console.error('Erreur notation:', err);
          this.messageErreur.set("❌ Erreur lors de l'enregistrement.");
          this.envoiEnCours.set(false);
        },
      });
  }

  // Fermer la modal sans noter
  annuler(): void {
    this.ferme.emit();
  }
}
