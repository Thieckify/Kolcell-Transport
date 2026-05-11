import { Injectable, inject, signal } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { SupabaseService } from './supabase';
import { AuthService } from './auth';
import {
  Notification,
  NotificationDb,
  notificationFromDb
} from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {

  private supabase = inject(SupabaseService);
  private authService = inject(AuthService);

  // Signal partagé : mes notifications (utilisé par la navbar)
  mesNotifications = signal<Notification[]>([]);


  // CREATE — appelée par les autres services lors d'un événement
  create(
    userId: string,
    type: string,
    titre: string,
    message: string,
    lien: string | null = null
  ): Observable<void> {
    return defer(() =>
      this.supabase.client
        .from('notifications')
        .insert({ user_id: userId, type, titre, message, lien })
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
      })
    );
  }


  // GET — charge mes notifications (limite 20)
  charger(): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    this.supabase.client
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(response => {
        if (!response.error && response.data) {
          const list = (response.data as NotificationDb[]).map(notificationFromDb);
          this.mesNotifications.set(list);
        }
      });
  }


  // Marquer une notification comme lue
  markAsRead(id: number): Observable<void> {
    return defer(() =>
      this.supabase.client
        .from('notifications')
        .update({ lue: true })
        .eq('id', id)
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);

        // Met à jour le signal local
        const list = this.mesNotifications().map(n =>
          n.id === id ? { ...n, lue: true } : n
        );
        this.mesNotifications.set(list);
      })
    );
  }


  // Marquer toutes mes notifications comme lues
  markAllAsRead(): Observable<void> {
    const userId = this.authService.currentUser()?.id;
    if (!userId) return defer(() => Promise.resolve());

    return defer(() =>
      this.supabase.client
        .from('notifications')
        .update({ lue: true })
        .eq('user_id', userId)
        .eq('lue', false)
    ).pipe(
      map(response => {
        if (response.error) throw new Error(response.error.message);
        const list = this.mesNotifications().map(n => ({ ...n, lue: true }));
        this.mesNotifications.set(list);
      })
    );
  }
}