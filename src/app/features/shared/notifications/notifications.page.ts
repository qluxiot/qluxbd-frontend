import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { NotificationsApi } from '../../../core/api/notifications.api';
import type { AppNotification } from '../../../core/models';

@Component({
  standalone: true,
  selector: 'app-notifications',
  imports: [
    CommonModule,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './notifications.page.html',
})
export class NotificationsPage {
  private notificationsApi = inject(NotificationsApi);
  private router = inject(Router);

  items = signal<AppNotification[]>([]);
  loading = signal(false);

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.notificationsApi.notifications().subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  markRead(n: AppNotification): void {
    if (!n.isRead) {
      this.notificationsApi.markNotificationRead(n.id).subscribe({
        next: () => {
          this.items.update((list) => list.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
        },
      });
    }
    const projectId = (n as AppNotification & { projectId?: string | number | null }).projectId;
    if (projectId) {
      this.router.navigate(['/iot'], { queryParams: { projectId } });
    }
  }

  markAllRead(): void {
    this.notificationsApi.markAllNotificationsRead().subscribe({
      next: () => {
        this.items.update((list) => list.map((x) => ({ ...x, isRead: true })));
      },
    });
  }
}
