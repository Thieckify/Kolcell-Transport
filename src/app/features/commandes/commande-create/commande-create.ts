import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Transporteur } from '../../../core/models/transporteur.model';
import { TransporteurService } from '../../../core/services/transporteur';
import { CommandeService } from '../../../core/services/commande';
import { AuthService } from '../../../core/services/auth';
import { NotificationService } from '../../../core/services/notification';

@Component({
  selector: 'app-commande-create',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './commande-create.html',
  styleUrl: './commande-create.scss',
})
export class CommandeCreate implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private transporteurService = inject(TransporteurService);
  private commandeService = inject(CommandeService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  // États
  transporteurs = signal<Transporteur[]>([]);
  transporteurSelectionne = signal<Transporteur | null>(null);
  envoiEnCours = signal(false);
  messageSucces = signal('');
  messageErreur = signal('');

  // COMPUTED — destinations disponibles selon le transporteur sélectionné
  // Si aucun transporteur choisi → tableau vide (pas de choix de destination)
  destinationsDisponibles = computed(() => {
    const t = this.transporteurSelectionne();
    return t ? t.destinations : [];
  });

  // Formulaire
  commandeForm = this.fb.group({
    transporteurNom: ['', Validators.required],
    nomClient: ['', [Validators.required, Validators.minLength(3)]],
    telephone: ['', [Validators.required, Validators.pattern(/^\+?[0-9 ]{8,}$/)]],
    villeDepart: ['', Validators.required],
    villeArrivee: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]],
    poids: [1, [Validators.required, Validators.min(0.1)]],
    dateRdv: ['', Validators.required],
  });

  // Liste des villes de départ (toutes les villes principales)
  villes = [
    'Dakar',
    'Thiès',
    'Saint-Louis',
    'Mbour',
    'Kaolack',
    'Ziguinchor',
    'Touba',
    'Diourbel',
    'Louga',
    'Matam',
  ];

  ngOnInit(): void {
    // Charger les transporteurs
    this.transporteurService.getAll().subscribe({
      next: (data) => {
        this.transporteurs.set(data);

        // Pré-remplissage si on vient d'un transporteur précis
        const transporteurId = this.route.snapshot.queryParamMap.get('transporteurId');
        if (transporteurId) {
          const t = data.find((x) => x.id === Number(transporteurId));
          if (t) {
            this.commandeForm.patchValue({ transporteurNom: t.nom });
            this.transporteurSelectionne.set(t);
          }
        }
      },
    });

    // Réagir au changement du champ "transporteurNom"
    // valueChanges = Observable qui émet à chaque modif du champ
    this.commandeForm.get('transporteurNom')!.valueChanges.subscribe((nom) => {
      const t = this.transporteurs().find((x) => x.nom === nom) ?? null;
      this.transporteurSelectionne.set(t);

      // Si la ville d'arrivée actuelle n'est plus desservie → la vider
      const villeActuelle = this.commandeForm.get('villeArrivee')?.value;
      if (t && villeActuelle && !t.destinations.includes(villeActuelle)) {
        this.commandeForm.patchValue({ villeArrivee: '' });
      }
    });
  }

  get f() {
    return this.commandeForm.controls;
  }

  onSubmit(): void {
    if (this.commandeForm.invalid) {
      this.commandeForm.markAllAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.messageErreur.set('');

    const v = this.commandeForm.value;
    const nouvelleCommande = {
      nomClient: v.nomClient!,
      telephone: v.telephone!,
      villeDepart: v.villeDepart!,
      villeArrivee: v.villeArrivee!,
      description: v.description!,
      poids: v.poids!,
      dateRdv: v.dateRdv!,
      transporteurNom: v.transporteurNom!,
      statut: 'en_attente' as const,
      clientId: this.authService.currentUser()?.id ?? null,
    };

    this.commandeService.create(nouvelleCommande).subscribe({
      next: (commande) => {
        this.messageSucces.set(`✅ Commande #${commande.id} créée avec succès !`);
        this.commandeForm.reset();
        this.envoiEnCours.set(false);

        // Trouve le user_id du transporteur ciblé pour le notifier
        const transporteur = this.transporteurs().find((t) => t.nom === commande.transporteurNom);
        if (transporteur?.userId) {
          this.notificationService
            .create(
              transporteur.userId,
              'nouvelle_commande',
              '📦 Nouvelle demande',
              `Vous avez reçu une nouvelle commande #${commande.id} de ${commande.nomClient}.`,
              '/transporteur/demandes',
            )
            .subscribe();
        }

        setTimeout(() => this.router.navigate(['/suivi']), 2000);
      },
      error: (err) => {
        console.error('Erreur création commande:', err);
        this.messageErreur.set('Erreur lors de la création. Réessayez.');
        this.envoiEnCours.set(false);
      },
    });
  }
}
