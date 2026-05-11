import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-profil-client',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profil-client.html',
  styleUrl: './profil-client.scss'
})
export class ProfilClient implements OnInit {

  // Injections
  private fb = inject(FormBuilder);
  authService = inject(AuthService);     // public car utilisé dans le HTML

  // États
  enregistrement = signal(false);
  messageSucces = signal('');
  messageErreur = signal('');

  // Formulaire (uniquement les champs modifiables)
  profilForm = this.fb.group({
    nom:       ['', [Validators.required, Validators.minLength(3)]],
    telephone: ['', [Validators.pattern(/^\+?[0-9 ]{8,}$/)]]
  });

  get f() {
    return this.profilForm.controls;
  }


  // Préremplit le formulaire avec les valeurs actuelles
  ngOnInit(): void {
    const profil = this.authService.currentProfile();
    if (profil) {
      this.profilForm.patchValue({
        nom: profil.nom,
        telephone: profil.telephone ?? ''
      });
    }
  }


  onSubmit(): void {
    if (this.profilForm.invalid) {
      this.profilForm.markAllAsTouched();
      return;
    }

    this.enregistrement.set(true);
    this.messageSucces.set('');
    this.messageErreur.set('');

    const v = this.profilForm.value;
    const changes = {
      nom: v.nom!,
      telephone: v.telephone || undefined  // undefined si vide → ne touche pas la colonne
    };

    this.authService.updateProfil(changes).subscribe({
      next: () => {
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