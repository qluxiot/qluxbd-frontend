import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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

import { SimulationsApi } from '../../../core/api/simulations.api';
import { AuthService } from '../../../core/auth.service';
import type { IotProfileStats, Project } from '../../../core/models';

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
  private simulationsApi = inject(SimulationsApi);
  private toast = inject(ToastController);
  private route = inject(ActivatedRoute);
  auth = inject(AuthService);

  projects = signal<Project[]>([]);
  stats = signal<IotProfileStats>({ completedCount: 0, pendingCount: 0 });
  highlightedProjectId = signal<string | null>(null);
  search = '';
  loading = signal(false);

  ionViewWillEnter(): void {
    const pid = this.route.snapshot.queryParamMap.get('projectId');
    this.highlightedProjectId.set(pid);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.simulationsApi.iotProjects(this.search.trim() || undefined).subscribe({
      next: (list) => {
        this.projects.set(list);
        this.loading.set(false);
        const pid = this.highlightedProjectId();
        if (pid) {
          setTimeout(() => {
            document.getElementById(`iot-project-${pid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 150);
        }
      },
      error: () => this.loading.set(false),
    });
    this.simulationsApi.iotStats().subscribe({
      next: (s) => this.stats.set(s),
    });
  }

  isMine(assignedToId?: string | null): boolean {
    const me = this.auth.user()?.id;
    return !!me && String(assignedToId) === String(me);
  }

  claim(simId: string): void {
    this.simulationsApi.claimSimulation(simId).subscribe({
      next: () => {
        this.showToast('Simulation claimed (Pending)');
        this.load();
      },
      error: (err) => this.showToast(err?.error?.message || 'Could not claim simulation', 'danger'),
    });
  }

  cancel(simId: string): void {
    this.simulationsApi.cancelSimulation(simId).subscribe({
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
    this.simulationsApi.completeSimulation(simId, file, description).subscribe({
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
    this.simulationsApi.reviseSimulation(simId, file, description).subscribe({
      next: () => {
        this.showToast('Revision PDF uploaded');
        this.load();
      },
      error: (err) => this.showToast(err?.error?.message || 'Could not upload revision', 'danger'),
    });
  }

  downloadDrawing(simId: string, fileName: string): void {
    this.simulationsApi.downloadDrawing(simId).subscribe((blob) => this.saveBlob(blob, fileName));
  }

  downloadReport(reportId: string, fileName: string): void {
    this.simulationsApi.downloadReport(reportId).subscribe((blob) => this.saveBlob(blob, fileName));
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
