import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService, AuditLogEntry } from '../../../core/services/admin';

@Component({
  selector: 'app-audit-admin',
  imports: [CommonModule, RouterLink],
  templateUrl: './audit-admin.html',
  styleUrl: './audit-admin.scss'
})
export class AuditAdmin implements OnInit {

  private adminService = inject(AdminService);

  // États
  entries = signal<AuditLogEntry[]>([]);
  chargement = signal(true);


  ngOnInit(): void {
    this.adminService.getAuditLog().subscribe({
      next: (data) => {
        this.entries.set(data);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false)
    });
  }


  // Renvoie un libellé lisible pour une action
  libelleAction(action: string): string {
    const libelles: Record<string, string> = {
      consult_commande: '🔓 Consultation contenu commande',
      ban_user:         '🚫 Bannissement utilisateur',
      delete_transporteur: '🗑️ Suppression transporteur'
    };
    return libelles[action] ?? action;
  }
}