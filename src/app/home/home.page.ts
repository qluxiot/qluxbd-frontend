import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import type { DashboardSummary, User } from '../core/models';
import { myr } from '../core/models';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonButton,
    IonButtons,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
})
export class HomePage {
  private api = inject(ApiService);
  auth = inject(AuthService);
  data = signal<DashboardSummary | null>(null);
  users = signal<User[]>([]);
  ownerId = '';
  fmt = myr;

  constructor() {
    if (this.auth.isAdmin()) this.api.users().subscribe((u) => this.users.set(u));
    this.load();
  }

  load(): void {
    this.api.summary(this.ownerId || undefined).subscribe((d) => this.data.set(d));
  }

  exportXlsx(): void {
    this.api.export(this.ownerId || undefined).subscribe((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qluxbd-projects.xlsx';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }
}
