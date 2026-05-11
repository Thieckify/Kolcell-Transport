import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule, FormBuilder, Validators,
  AbstractControl, ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';



// Validator custom : vérifie que password === confirmPassword
function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pwd = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pwd === confirm ? null : { passwordMismatch: true };
}


@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {

    // Injections
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  // États (signals)
  envoiEnCours = signal(false);
  messageErreur = signal('');
  messageSucces = signal('');
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update(v => !v);
  }

    // Formulaire avec validation croisée (mots de passe identiques)
  registerForm = this.fb.group({
    nom:             ['', [Validators.required, Validators.minLength(3)]],
    telephone:       ['', [Validators.required, Validators.pattern(/^\+?[0-9 ]{8,}$/)]],
    email:           ['', [Validators.required, Validators.email]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, {
    validators: passwordsMatchValidator
  });

  // Raccourci pour accéder aux contrôles dans le HTML
  get f() {
    return this.registerForm.controls;
  }

    onSubmit(): void {
    // Étape 1 : si invalide, afficher les erreurs
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    // Étape 2 : désactiver le bouton + reset des messages
    this.envoiEnCours.set(true);
    this.messageErreur.set('');
    this.messageSucces.set('');

    // Étape 3 : récupérer les valeurs
    const v = this.registerForm.value;
    const nom       = v.nom!;
    const telephone = v.telephone!;
    const email     = v.email!;
    const password  = v.password!;

    // Étape 4 : appel API
    this.authService.register(email, password, nom, telephone).subscribe({
      next: () => {
        this.messageSucces.set('✅ Compte créé avec succès ! Redirection...');
        this.envoiEnCours.set(false);

        // Attendre la session puis rediriger selon le rôle
        setTimeout(() => this.attendreEtRediriger(), 1500);
      },
      error: (err) => {
        console.error('Erreur register:', err);
        this.messageErreur.set(this.traduireErreur(err.message));
        this.envoiEnCours.set(false);
      }
    });
  }


  // Polling : attend que currentProfile soit chargé puis redirige selon le rôle
  private attendreEtRediriger(): void {
    const verifier = () => {
      const profil = this.authService.currentProfile();

      if (profil) {
        if (profil.role === 'admin')             this.router.navigate(['/admin']);
        else if (profil.role === 'transporteur') this.router.navigate(['/transporteur']);
        else                                      this.router.navigate(['/transporteurs']);
      } else {
        setTimeout(verifier, 100);
      }
    };
    verifier();
  }


  // Traduit les erreurs Supabase en messages clairs
  private traduireErreur(msg: string): string {
    if (msg.includes('User already registered') || msg.includes('already exists')) {
      return '❌ Cet email est déjà utilisé.';
    }
    if (msg.includes('Password should be at least')) {
      return '❌ Le mot de passe est trop court.';
    }
    if (msg.includes('Invalid email')) {
      return '❌ Email invalide.';
    }
    return '❌ Erreur lors de la création du compte. Réessayez.';
  }
}