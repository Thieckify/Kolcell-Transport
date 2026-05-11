import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { NotificationService } from '../../../core/services/notification';
import { NotificationsDropdown } from '../notifications-dropdown/notifications-dropdown';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, NotificationsDropdown],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {

  // Injections
  authService = inject(AuthService);
  notificationService = inject(NotificationService);    // public car utilisé dans le HTML
  private router = inject(Router);

  isMenuOpen = false;
  dropdownOuvert = signal(false);

  // Compteur des notifications non lues
  nbNonLues = computed(() =>
    this.notificationService.mesNotifications().filter(n => !n.lue).length
  );


  ngOnInit(): void {
    // Charge les notifs si l'user est connecté
    if (this.authService.isLoggedIn()) {
      this.notificationService.charger();
    }
  }


  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }


  toggleDropdown() {
    this.dropdownOuvert.update(v => !v);
    if (this.dropdownOuvert()) {
      this.notificationService.charger();
    }
  }


  fermerDropdown() {
    this.dropdownOuvert.set(false);
  }


  logout() {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: (err) => console.error('Erreur logout:', err)
    });
  }
}
