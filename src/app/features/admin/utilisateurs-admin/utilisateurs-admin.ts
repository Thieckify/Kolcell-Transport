import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin';
import { Profile } from '../../../core/services/auth';

// Type local : profil + email (l'email vient d'auth.users)
type ProfileAvecEmail = Profile & { email: string };

@Component({
  selector: 'app-utilisateurs-admin',
  imports: [CommonModule, RouterLink],
  templateUrl: './utilisateurs-admin.html',
  styleUrl: './utilisateurs-admin.scss'
})
export class UtilisateursAdmin implements OnInit {

  private adminService = inject(AdminService);

  // États
  users = signal<ProfileAvecEmail[]>([]);
  chargement = signal(true);
  actionEnCours = signal<string | null>(null);

  // Filtre : 'tous' | 'client' | 'transporteur' | 'admin' | 'bannis'
  filtre = signal<'tous' | 'client' | 'transporteur' | 'admin' | 'bannis'>('tous');


  // Liste filtrée selon le filtre actif
  usersFiltres = computed(() => {
    const liste = this.users();
    const f = this.filtre();

    if (f === 'tous') return liste;
    if (f === 'bannis') return liste.filter(u => u.banni);

    // Sinon filtre par rôle
    return liste.filter(u => u.role === f);
  });


  // Compte les users par catégorie (pour les boutons filtre)
  compter(categorie: 'tous' | 'client' | 'transporteur' | 'admin' | 'bannis'): number {
    const liste = this.users();
    if (categorie === 'tous') return liste.length;
    if (categorie === 'bannis') return liste.filter(u => u.banni).length;
    return liste.filter(u => u.role === categorie).length;
  }


  ngOnInit(): void {
    this.charger();
  }


  charger(): void {
    this.chargement.set(true);
    this.adminService.getAllProfiles().subscribe({
      next: (data) => {
        this.users.set(data);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }


  // Bannir un utilisateur (demande la raison)
  bannir(user: ProfileAvecEmail): void {
    const raison = prompt(`Raison du bannissement de ${user.nom} :`);
    if (!raison || raison.trim().length === 0) return;

    this.actionEnCours.set(user.id);

    this.adminService.banUser(user.id, raison).subscribe({
      next: () => {
        // Met à jour localement
        const liste = this.users().map(u =>
          u.id === user.id
            ? { ...u, banni: true, banni_raison: raison, banni_le: new Date().toISOString() }
            : u
        );
        this.users.set(liste);
        this.actionEnCours.set(null);
      },
      error: (err) => {
        console.error('Erreur bannissement:', err);
        this.actionEnCours.set(null);
        alert('Erreur lors du bannissement.');
      }
    });
  }


  // Débannir un utilisateur
  debannir(user: ProfileAvecEmail): void {
    const ok = confirm(`Débannir ${user.nom} ?`);
    if (!ok) return;

    this.actionEnCours.set(user.id);

    this.adminService.unbanUser(user.id).subscribe({
      next: () => {
        const liste = this.users().map(u =>
          u.id === user.id
            ? { ...u, banni: false, banni_raison: null, banni_le: null }
            : u
        );
        this.users.set(liste);
        this.actionEnCours.set(null);
      },
      error: (err) => {
        console.error('Erreur débannissement:', err);
        this.actionEnCours.set(null);
        alert('Erreur lors du débannissement.');
      }
    });
  }
}