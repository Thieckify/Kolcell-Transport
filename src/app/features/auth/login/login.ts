import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  // Injections
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  // États (signals)
  envoiEnCours = signal(false);
  messageErreur = signal('');
  showPassword = signal(false);

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  // Formulaire avec validation
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  // Raccourci pour accéder aux contrôles dans le HTML
  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    // Étape 1 : si invalide, afficher les erreurs
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    // Étape 2 : désactiver le bouton
    this.envoiEnCours.set(true);
    this.messageErreur.set('');

    // Étape 3 : récupérer les valeurs (! = "je suis sûr que ce n'est pas null")
    const email = this.loginForm.value.email!;
    const password = this.loginForm.value.password!;

    // Étape 4 : appel API
    this.authService.login(email, password).subscribe({
      next: () => {
        // Étape 5a : succès → redirection selon le rôle
        this.attendreEtRediriger();
      },
      error: (err) => {
        // Étape 5b : erreur → message clair
        console.error('Erreur login:', err);
        this.messageErreur.set(this.traduireErreur(err.message));
        this.envoiEnCours.set(false);
      },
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

  // Traduit les erreurs techniques en messages clairs pour l'utilisateur
  private traduireErreur(msg: string): string {
    if (msg.includes('Invalid login credentials')) {
      return '❌ Email ou mot de passe incorrect.';
    }
    if (msg.includes('Email not confirmed')) {
      return '❌ Email non confirmé. Vérifiez votre boîte mail.';
    }
    return '❌ Erreur de connexion. Réessayez.';
  }
}
