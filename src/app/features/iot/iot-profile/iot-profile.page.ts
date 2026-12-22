import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonAvatar,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonModal,
  IonRow,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { SimulationsApi } from '../../../core/api/simulations.api';
import { UsersApi } from '../../../core/api/users.api';
import { AuthService } from '../../../core/auth.service';
import type { IotProfileStats } from '../../../core/models';

@Component({
  standalone: true,
  selector: 'app-iot-profile',
  imports: [
    CommonModule,
    FormsModule,
    IonAvatar,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonModal,
    IonRow,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './iot-profile.page.html',
})
export class IotProfilePage {
  private simulationsApi = inject(SimulationsApi);
  private usersApi = inject(UsersApi);
  private toast = inject(ToastController);
  auth = inject(AuthService);

  stats = signal<IotProfileStats>({
    completedCount: 0,
    pendingCount: 0,
    completedSimulations: [],
    pendingSimulations: [],
  });
  loading = signal(false);
  saving = signal(false);
  settingsOpen = signal(false);

  fullName = '';
  email = '';
  currentPassword = '';
  password = '';
  avatarUrl: string | null = null;

  ionViewWillEnter(): void {
    const u = this.auth.user();
    this.fullName = u?.fullName || '';
    this.email = u?.email || '';
    this.avatarUrl = u?.avatarUrl || null;
    this.currentPassword = '';
    this.password = '';
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.simulationsApi.iotStats().subscribe({
      next: (s) => {
        this.stats.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      this.showToast('Image must be under 1 MB', 'danger');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarUrl = reader.result as string;
      this.saveCustomization();
    };
    reader.readAsDataURL(file);
  }

  saveCustomization(): void {
    this.saving.set(true);
    this.usersApi.updateMyProfile({ avatarUrl: this.avatarUrl }).subscribe({
      next: (updated) => {
        const current = this.auth.user();
        if (current) {
          const next = { ...current, avatarUrl: updated.avatarUrl };
          localStorage.setItem('qlux_user', JSON.stringify(next));
          this.auth.user.set(next);
        }
        this.saving.set(false);
        this.showToast('Profile picture updated');
      },
      error: (err) => {
        this.saving.set(false);
        this.showToast(err?.error?.message || 'Could not update profile picture', 'danger');
      },
    });
  }

  saveSettings(): void {
    const body: { fullName?: string; email?: string; currentPassword?: string; password?: string } = {};
    if (this.fullName.trim()) body.fullName = this.fullName.trim();
    if (this.email.trim()) body.email = this.email.trim();
    if (this.password.trim()) {
      if (!this.currentPassword.trim()) {
        this.showToast('Please enter your current password first', 'danger');
        return;
      }
      if (this.password.trim().length < 8) {
        this.showToast('New password must be at least 8 characters', 'danger');
        return;
      }
      body.currentPassword = this.currentPassword.trim();
      body.password = this.password.trim();
    }
    this.saving.set(true);
    this.usersApi.updateMyProfile(body).subscribe({
      next: (updated) => {
        const current = this.auth.user();
        if (current) {
          const next = { ...current, fullName: updated.fullName, email: updated.email };
          localStorage.setItem('qlux_user', JSON.stringify(next));
          this.auth.user.set(next);
        }
        this.currentPassword = '';
        this.password = '';
        this.saving.set(false);
        this.settingsOpen.set(false);
        this.showToast('Account settings updated');
      },
      error: (err) => {
        this.saving.set(false);
        this.showToast(err?.error?.message || 'Could not update settings', 'danger');
      },
    });
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
