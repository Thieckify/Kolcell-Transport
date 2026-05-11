import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { AdminService, AdminStats } from '../../../core/services/admin';

@Component({
  selector: 'app-dashboard-admin',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-admin.html',
  styleUrl: './dashboard-admin.scss'
})
export class DashboardAdmin implements OnInit {

  // Public car utilisé dans le HTML (nom de l'admin)
  authService = inject(AuthService);

  // Service métier admin
  private adminService = inject(AdminService);

  // États
  stats = signal<AdminStats | null>(null);
  chargement = signal(true);


  // Charge les KPIs au démarrage
  ngOnInit(): void {
    this.adminService.getStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.chargement.set(false);
      },
      error: (err) => {
        console.error('Erreur chargement stats:', err);
        this.chargement.set(false);
      }
    });
  }
}