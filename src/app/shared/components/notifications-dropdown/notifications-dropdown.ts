import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../../core/services/notification';
import { Notification } from '../../../core/models/notification.model';

@Component({
  selector: 'app-notifications-dropdown',
  imports: [CommonModule],
  templateUrl: './notifications-dropdown.html',
  styleUrl: './notifications-dropdown.scss'
})
export class NotificationsDropdown {

  // Output : signale au parent (navbar) qu'on veut fermer le dropdown
  @Output() fermer = new EventEmitter<void>();

  // Injections
  notificationService = inject(NotificationService);     // public car utilisé dans le HTML
  private router = inject(Router);


  // Au clic sur une notification : marquer comme lue + naviguer
  ouvrir(notif: Notification): void {
    if (!notif.lue) {
      this.notificationService.markAsRead(notif.id).subscribe();
    }

    if (notif.lien) {
      this.router.navigate([notif.lien]);
    }

    this.fermer.emit();
  }


  // Tout marquer comme lu
  toutMarquerLu(): void {
    this.notificationService.markAllAsRead().subscribe();
  }


  // Renvoie une icône selon le type de notif
  icone(type: string): string {
    const icones: Record<string, string> = {
      nouvelle_commande:   '📦',
      commande_acceptee:   '👍',
      commande_refusee:    '❌',
      commande_en_route:   '🚚',
      commande_livree:     '✅',
      note_recue:          '⭐'
    };
    return icones[type] ?? '🔔';
  }


  // Renvoie un format relatif "il y a X minutes"
  tempsRelatif(date: string): string {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const heures = Math.floor(diff / 3600000);
    const jours = Math.floor(diff / 86400000);

    if (minutes < 1) return 'à l\'instant';
    if (minutes < 60) return `il y a ${minutes} min`;
    if (heures < 24)  return `il y a ${heures} h`;
    if (jours < 30)   return `il y a ${jours} j`;
    return new Date(date).toLocaleDateString('fr-FR');
  }
}