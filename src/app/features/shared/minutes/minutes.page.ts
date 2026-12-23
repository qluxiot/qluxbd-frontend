import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonMenuButton,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { MinutesApi, type MinuteMeeting } from '../../../core/api/minutes.api';
import { AuthService } from '../../../core/auth.service';

@Component({
  standalone: true,
  selector: 'app-minutes',
  imports: [
    CommonModule,
    FormsModule,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonMenuButton,
    IonModal,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './minutes.page.html',
})
export class MinutesPage {
  private api = inject(MinutesApi);
  private toast = inject(ToastController);
  auth = inject(AuthService);

  selectedTeam: 'BD' | 'IOT' = 'BD';
  items = signal<MinuteMeeting[]>([]);
  loading = signal(false);
  saving = signal(false);

  bdModalOpen = signal(false);
  iotModalOpen = signal(false);

  bdForm = { agenda: '', meetingDate: '', venue: '', discussions: '', action: '' };
  iotForm: { agenda: string; file: File | null } = { agenda: '', file: null };

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.list(this.selectedTeam).subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  canAddBd(): boolean {
    const r = this.auth.user()?.role;
    return r === 'BD' || r === 'SUPER_ADMIN';
  }

  canAddIot(): boolean {
    const r = this.auth.user()?.role;
    return r === 'IOT' || r === 'SUPER_ADMIN';
  }

  saveBd(): void {
    if (!this.bdForm.agenda.trim()) {
      this.showToast('Agenda is required', 'danger');
      return;
    }
    this.saving.set(true);
    this.api.createBd(this.bdForm).subscribe({
      next: () => {
        this.bdForm = { agenda: '', meetingDate: '', venue: '', discussions: '', action: '' };
        this.bdModalOpen.set(false);
        this.saving.set(false);
        this.showToast('Minute meeting added');
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.showToast(err?.error?.message || 'Failed to save', 'danger');
      },
    });
  }

  onIotFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.iotForm.file = input.files?.[0] ?? null;
  }

  saveIot(): void {
    if (!this.iotForm.agenda.trim() || !this.iotForm.file) {
      this.showToast('Agenda and PDF file are required', 'danger');
      return;
    }
    this.saving.set(true);
    this.api.createIot(this.iotForm.agenda, this.iotForm.file).subscribe({
      next: () => {
        this.iotForm = { agenda: '', file: null };
        this.iotModalOpen.set(false);
        this.saving.set(false);
        this.showToast('IOT minute meeting uploaded');
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.showToast(err?.error?.message || 'Failed to upload', 'danger');
      },
    });
  }

  download(m: MinuteMeeting): void {
    this.api.download(m.id).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = m.fileName || 'minute-meeting.pdf';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
