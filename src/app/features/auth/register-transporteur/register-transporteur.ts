import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule, FormBuilder, Validators,
  AbstractControl, ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { RegisterTransporteurDto } from '../../../core/models/auth.dto';

// Validator custom : vérifie que password === confirmPassword
function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pwd = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pwd === confirm ? null : { passwordMismatch: true };
}


@Component({
  selector: 'app-register-transporteur',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register-transporteur.html',
  styleUrl: './register-transporteur.scss'
})
export class RegisterTransporteur {

    // Injections
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  // États
  envoiEnCours = signal(false);
  messageErreur = signal('');
  messageSucces = signal('');

  // Liste fixe des villes proposées (cochables)
  villesProposees = [
    'Dakar', 'Thiès', 'Saint-Louis', 'Mbour', 'Kaolack',
    'Ziguinchor', 'Touba', 'Diourbel', 'Louga', 'Matam',
    'Kolda', 'Kaffrine', 'Sédhiou', 'Tambacounda'
  ];

  // Signal contenant les destinations actuellement cochées
  destinationsCochees = signal<Set<string>>(new Set());

    // Formulaire avec validation croisée (mots de passe identiques)
  registerForm = this.fb.group({
    // Côté personnel
    nomGerant:       ['', [Validators.required, Validators.minLength(3)]],
    email:           ['', [Validators.required, Validators.email]],
    telephone:       ['', [Validators.required, Validators.pattern(/^\+?[0-9 ]{8,}$/)]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],

    // Côté société
    nomSociete:      ['', [Validators.required, Validators.minLength(3)]],
    description:     ['', [Validators.required, Validators.minLength(20)]],
    prixDepart:      [3000, [Validators.required, Validators.min(1000)]],
    imageUrl:        ['']  // optionnel : pas de validator
  }, {
    validators: passwordsMatchValidator
  });

  // Raccourci pour accéder aux contrôles dans le HTML
  get f() {
    return this.registerForm.controls;
  }

    // Coche/décoche une ville
  toggleDestination(ville: string): void {
    // On clone le Set pour qu'Angular détecte le changement
    const set = new Set(this.destinationsCochees());

    if (set.has(ville)) {
      set.delete(ville);
    } else {
      set.add(ville);
    }

    // .set() avec le nouveau Set → le signal notifie les abonnés
    this.destinationsCochees.set(set);
  }

  // Vérifie si une ville est dans le Set (utilisé dans le HTML)
  estCochee(ville: string): boolean {
    return this.destinationsCochees().has(ville);
  }

      onSubmit(): void {
    const destinations = Array.from(this.destinationsCochees());
    if (this.registerForm.invalid || destinations.length === 0) {
      this.registerForm.markAllAsTouched();
      if (destinations.length === 0) {
        this.messageErreur.set('❌ Sélectionnez au moins une destination.');
      }
      return;
    }

    this.envoiEnCours.set(true);
    this.messageErreur.set('');
    this.messageSucces.set('');

    const v = this.registerForm.value;

    // Construction du DTO
    const dto: RegisterTransporteurDto = {
      email:        v.email!,
      password:     v.password!,
      nomGerant:    v.nomGerant!,
      telephone:    v.telephone!,
      nomSociete:   v.nomSociete!,
      description:  v.description!,
      destinations: destinations,
      prixDepart:   v.prixDepart!,
      imageUrl:     v.imageUrl ||
        `https://placehold.co/600x400/2563eb/white?text=${encodeURIComponent(v.nomSociete!)}`
    };

    // Un seul argument, super clair
    this.authService.registerTransporteur(dto).subscribe({
      next: () => {
        this.messageSucces.set('✅ Compte transporteur créé ! Redirection...');
        this.envoiEnCours.set(false);
        setTimeout(() => this.router.navigate(['/transporteurs']), 1500);
      },
      error: (err) => {
        console.error('Erreur registerTransporteur:', err);
        this.messageErreur.set(this.traduireErreur(err.message));
        this.envoiEnCours.set(false);
      }
    });
  }


  // Traduit les erreurs Supabase en messages clairs
  private traduireErreur(msg: string): string {
    if (msg.includes('User already registered') || msg.includes('already exists')) {
      return '❌ Cet email est déjà utilisé.';
    }
    if (msg.includes('Password should be at least')) {
      return '❌ Le mot de passe est trop court.';
    }
    return '❌ Erreur lors de la création. Réessayez.';
  }

}