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
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRow,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import type { IotProfileStats, Project } from '../core/models';

@Component({
  standalone: true,
  selector: 'app-iot',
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
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonRow,
    IonSearchbar,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './iot.page.html',
})
export class IotPage {
  private api = inject(ApiService);
  private toast = inject(ToastController);
  auth = inject(AuthService);

  projects = signal<Project[]>([]);
  stats = signal<IotProfileStats>({ completedCount: 0, pendingCount: 0 });
  search = '';
  loading = signal(false);

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.iotProjects(this.search.trim() || undefined).subscribe({
      next: (list) => {
        this.projects.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.api.iotStats().subscribe({
      next: (s) => this.stats.set(s),
    });
  }

  isMine(assignedToId?: string | null): boolean {
    const me = this.auth.user()?.id;
    return !!me && String(assignedToId) === String(me);
  }

  claim(simId: string): void {
    this.api.claimSimulation(simId).subscribe({
      next: () => {
        this.showToast('Simulation claimed (Pending)');
        this.load();
      },
      error: (err) => this.showToast(err?.error?.message || 'Could not claim simulation', 'danger'),
    });
  }

  cancel(simId: string): void {
    this.api.cancelSimulation(simId).subscribe({
      next: () => {
        this.showToast('Simulation cancelled (Incomplete)');
        this.load();
      },
      error: (err) => this.showToast(err?.error?.message || 'Could not cancel simulation', 'danger'),
    });
  }

  complete(simId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const description = window.prompt('Short description for this report (optional):') ?? undefined;
    this.api.completeSimulation(simId, file, description).subscribe({
      next: () => {
        this.showToast('PDF uploaded & simulation marked Completed');
        this.load();
      },
      error: (err) => this.showToast(err?.error?.message || 'Could not complete simulation', 'danger'),
    });
  }

  revise(simId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const description = window.prompt('Short description for this revision (optional):') ?? undefined;
    this.api.reviseSimulation(simId, file, description).subscribe({
      next: () => {
        this.showToast('Revision PDF uploaded');
        this.load();
      },
      error: (err) => this.showToast(err?.error?.message || 'Could not upload revision', 'danger'),
    });
  }

  downloadDrawing(simId: string, fileName: string): void {
    this.api.downloadDrawing(simId).subscribe((blob) => this.saveBlob(blob, fileName));
  }

  downloadReport(reportId: string, fileName: string): void {
    this.api.downloadReport(reportId).subscribe((blob) => this.saveBlob(blob, fileName));
  }

  private saveBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
