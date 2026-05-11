import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin';
import { AuthService } from '../../../core/services/auth';
import { Commande } from '../../../core/models/commande.model';

@Component({
  selector: 'app-commandes-admin',
  imports: [CommonModule, RouterLink],
  templateUrl: './commandes-admin.html',
  styleUrl: './commandes-admin.scss'
})
export class CommandesAdmin implements OnInit {

  private adminService = inject(AdminService);
  private authService = inject(AuthService);

  // États
  commandes = signal<Commande[]>([]);
  chargement = signal(true);

  // Set des IDs de commandes dont le contenu a été déverrouillé
  contenuVisible = signal<Set<number>>(new Set());


  ngOnInit(): void {
    this.charger();
  }


  charger(): void {
    this.chargement.set(true);
    this.adminService.getAllCommandes().subscribe({
      next: (data) => {
        this.commandes.set(data);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }


  // Vérifie si le contenu d'une commande est visible
  estVisible(commandeId: number): boolean {
    return this.contenuVisible().has(commandeId);
  }


  // Demande la raison + log + déverrouille le contenu
  afficherContenu(commande: Commande): void {
    const raison = prompt(
      `Raison de la consultation du contenu de la commande #${commande.id} :`
    );

    if (!raison || raison.trim().length === 0) return;

    const adminId = this.authService.currentUser()?.id;
    if (!adminId) return;

    // Log l'action AVANT d'afficher (sécurité : si le log échoue, on n'affiche pas)
    this.adminService.logAction(
      adminId,
      'consult_commande',
      'commande',
      String(commande.id),
      raison
    ).subscribe({
      next: () => {
        // Ajoute l'id au Set (clone pour la réactivité)
        const set = new Set(this.contenuVisible());
        set.add(commande.id);
        this.contenuVisible.set(set);
      },
      error: () => {
        alert('Erreur lors de l\'enregistrement de la consultation. Contenu non affiché.');
      }
    });
  }


  // Renvoie le label du statut en français
  libelleStatut(statut: string): string {
    const libelles: Record<string, string> = {
      en_attente: '⏳ En attente',
      acceptee:   '👍 Acceptée',
      en_route:   '🚚 En route',
      livree:     '✅ Livrée',
      annulee:    '❌ Annulée'
    };
    return libelles[statut] ?? statut;
  }
}