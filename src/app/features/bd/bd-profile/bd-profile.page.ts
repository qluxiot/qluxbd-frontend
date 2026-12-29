import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  IonBadge,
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
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ProjectsApi } from '../../../core/api/projects.api';
import { AuthService } from '../../../core/auth.service';
import type { Project } from '../../../core/models';

@Component({
  standalone: true,
  selector: 'app-bd-profile',
  imports: [
    CommonModule,
    IonBadge,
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
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './bd-profile.page.html',
})
export class BdProfilePage {
  private projectsApi = inject(ProjectsApi);
  auth = inject(AuthService);

  projects = signal<Project[]>([]);
  loading = signal(false);

  poReceivedProjects = computed(() =>
    this.projects().filter((p) => p.stage === 'PO Received' || p.stage === 'Closed Won (PO Received)'),
  );
  unsuccessfulProjects = computed(() =>
    this.projects().filter((p) => p.stage === 'Unsuccessful' || p.stage === 'Closed Lost'),
  );
  completedProjects = computed(() => this.projects().filter((p) => p.stage === 'Completed'));
  activeProjects = computed(() => this.projects().filter((p) => p.stage !== 'Completed'));

  ionViewWillEnter(): void {
    this.loading.set(true);
    this.projectsApi.projects({}).subscribe({
      next: (list) => {
        this.projects.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
