import type { OnDestroy, OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonBadge,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
  IonSplitPane,
} from '@ionic/angular';

import { NotificationsApi } from '../../core/api/notifications.api';
import { AuthService } from '../../core/auth.service';
import type { Role } from '../../core/models';

interface NavItem {
  label: string;
  route: string;
  roles: Role[];
  badge?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', route: '/home', roles: ['BD', 'SUPER_ADMIN'] },
  { label: 'Projects', route: '/projects', roles: ['BD', 'SUPER_ADMIN'] },
  { label: 'Customers', route: '/customers', roles: ['BD', 'SUPER_ADMIN'] },
  { label: 'IOT Simulations', route: '/iot', roles: ['IOT', 'SUPER_ADMIN'] },
  { label: 'My IOT Profile', route: '/iot-profile', roles: ['IOT'] },
  { label: 'Team Chat', route: '/chat', roles: ['BD', 'IOT', 'SUPER_ADMIN'] },
  { label: 'Notifications', route: '/notifications', roles: ['IOT'], badge: true },
  { label: 'Team', route: '/team', roles: ['SUPER_ADMIN'] },
];

@Component({
  selector: 'app-shell',
  templateUrl: 'shell.component.html',
  styleUrl: 'shell.component.scss',
  imports: [
    RouterLink,
    RouterLinkActive,
    IonBadge,
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    IonMenu,
    IonMenuToggle,
    IonRouterOutlet,
    IonSplitPane,
  ],
})
export class ShellComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  private notificationsApi = inject(NotificationsApi);
  unreadCount = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly navItems = computed(() => {
    const role = this.auth.user()?.role;
    return role ? NAV_ITEMS.filter((item) => item.roles.includes(role)) : [];
  });

  ngOnInit(): void {
    if (this.auth.user()?.role === 'IOT') {
      this.refreshUnread();
      this.timer = setInterval(() => this.refreshUnread(), 15000);
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  refreshUnread(): void {
    this.notificationsApi.notifications().subscribe({
      next: (res) => this.unreadCount.set(res.unreadCount),
    });
  }
}
