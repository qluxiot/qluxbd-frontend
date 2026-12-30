import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonModal,
  IonNote,
  IonRange,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { CustomersApi } from '../../../core/api/customers.api';
import { DashboardApi } from '../../../core/api/dashboard.api';
import { ProjectsApi } from '../../../core/api/projects.api';
import { SimulationsApi } from '../../../core/api/simulations.api';
import { UsersApi } from '../../../core/api/users.api';
import { AuthService } from '../../../core/auth.service';
import type { Activity, Customer, Pic, Project, User } from '../../../core/models';
import { PRODUCTS, STAGES, myr, stageProgress } from '../../../core/models';

const blank = () => ({
  customerId: '',
  picId: '',
  projectName: '',
  siteLocation: '',
  productsText: '',
  projectValue: 0,
  startDate: '',
  estimatedCompletionDate: '',
  nextFollowUpDate: '',
  simulationCount: 0,
  stage: STAGES[0].name,
  progressPercentage: STAGES[0].progress,
  progressRemark: '',
  lostReason: '',
});

@Component({
  selector: 'app-projects',
  templateUrl: 'projects.page.html',
  styleUrls: ['projects.page.scss'],
  imports: [
    DatePipe,
    FormsModule,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonModal,
    IonNote,
    IonRange,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class ProjectsPage {
  stageClass(stage: string): string {
    if (stage === 'Closed Lost') return 'lost';
    if (stage === 'Closed Won (PO Received)' || stage === 'Completed') return 'won';
    if (stage === 'Delivery & Installation' || stage === 'Testing & Commissioning (T&C)') return 'warn';
    return '';
  }

  private customersApi = inject(CustomersApi);
  private dashboardApi = inject(DashboardApi);
  private projectsApi = inject(ProjectsApi);
  private simulationsApi = inject(SimulationsApi);
  private usersApi = inject(UsersApi);
  private route = inject(ActivatedRoute);
  auth = inject(AuthService);
  stages = STAGES;
  products = PRODUCTS;
  fmt = myr;
  view: 'table' | 'board' = 'table';
  search = '';
  stageFilter = '';
  ownerFilter = '';
  projects = signal<Project[]>([]);
  customers = signal<Customer[]>([]);
  users = signal<User[]>([]);
  activities = signal<Activity[]>([]);
  pics = signal<Pic[]>([]);
  open = signal(false);
  error = signal('');
  editId = '';
  remark = '';
  form = blank();

  ionViewWillEnter(): void {
    if (!this.auth.isAdmin()) {
      this.ownerFilter = '';
      this.users.set([]);
    } else {
      this.usersApi.users().subscribe((u) => this.users.set(u));
    }
    this.customersApi.customers().subscribe((c) => this.customers.set(c));
    this.load();
    const openId = this.route.snapshot.queryParamMap.get('open');
    if (openId) this.projectsApi.project(openId).subscribe((p) => this.openProject(p));
  }

  load(): void {
    this.projectsApi
      .projects({ search: this.search, stage: this.stageFilter, ownerId: this.ownerFilter })
      .subscribe((p) => this.projects.set(p));
  }

  byStage(stage: string): Project[] {
    return this.projects().filter((p) => p.stage === stage);
  }

  openProject(p?: Project): void {
    this.error.set('');
    this.remark = '';
    this.editId = p?.id ?? '';
    this.form = p
      ? {
          customerId: p.customerId,
          picId: (p as { picId?: string }).picId ?? '',
          projectName: p.projectName,
          siteLocation: p.siteLocation,
          productsText: (p.productsOffered ?? []).join(', '),
          projectValue: Number(p.projectValue),
          startDate: p.startDate?.slice(0, 10) ?? '',
          estimatedCompletionDate: p.estimatedCompletionDate?.slice(0, 10) ?? '',
          nextFollowUpDate: p.nextFollowUpDate?.slice(0, 10) ?? '',
          simulationCount: p.simulations?.length ?? 0,
          stage: p.stage,
          progressPercentage: p.progressPercentage,
          progressRemark: (p as { progressRemark?: string }).progressRemark ?? '',
          lostReason: p.lostReason ?? '',
        }
      : blank();
    this.pics.set(p?.customer?.pics ?? []);
    this.activities.set([]);
    if (p) this.projectsApi.project(p.id).subscribe((d) => this.activities.set(d.activities ?? []));
    this.open.set(true);
  }

  onStage(): void {
    this.form.progressPercentage = stageProgress(this.form.stage);
  }

  selectedCustomerPics() {
    return this.customers().find((c) => String(c.id) === String(this.form.customerId))?.pics ?? [];
  }

  save(): void {
    const f = this.form;
    if (!f.customerId || !f.projectName || !f.siteLocation) {
      this.error.set('Customer, project name and site location are required');
      return;
    }
    if (f.stage === 'Closed Lost' && !f.lostReason.trim()) {
      const reason = prompt('Reason for Closed Lost?');
      if (!reason?.trim()) {
        this.error.set('A lost reason is required for Closed Lost');
        return;
      }
      f.lostReason = reason.trim();
    }
    const body: Record<string, unknown> = {
      projectName: f.projectName,
      siteLocation: f.siteLocation,
      productsOffered: f.productsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      projectValue: Number(f.projectValue),
      stage: f.stage,
      progressPercentage: Number(f.progressPercentage),
    };
    if (!this.editId) body['customerId'] = f.customerId;
    if (f.startDate) body['startDate'] = f.startDate;
    if (f.estimatedCompletionDate) body['estimatedCompletionDate'] = f.estimatedCompletionDate;
    if (f.nextFollowUpDate) body['nextFollowUpDate'] = f.nextFollowUpDate;
    body['simulationCount'] = Number(f.simulationCount) || 0;
    if (!this.editId && this.simDrafts.length > 0) {
      body['simulationTitles'] = this.simDrafts.map((d) => d.title);
    }
    if (f.progressRemark !== undefined) body['progressRemark'] = f.progressRemark;
    if (f.stage === 'Unsuccessful' || f.stage === 'Closed Lost') body['lostReason'] = f.lostReason;
    const req = this.editId ? this.projectsApi.updateProject(this.editId, body) : this.projectsApi.createProject(body);
    req.subscribe({
      next: (created) => {
        if (!this.editId && created?.simulations?.length) {
          this.simDrafts.forEach((d, idx) => {
            const sim = created.simulations?.[idx];
            if (d.file && sim) {
              this.simulationsApi.uploadDrawing(sim.id, d.file).subscribe();
            }
          });
        }
        this.simDrafts = [];
        this.open.set(false);
        this.load();
      },
      error: (e: { error?: { message?: string | string[] } }) =>
        this.error.set([e.error?.message ?? 'Failed'].flat().join(', ')),
    });
  }

  remove(): void {
    if (!confirm('Delete this project?')) return;
    this.projectsApi.deleteProject(this.editId).subscribe(() => {
      this.open.set(false);
      this.load();
    });
  }

  addRemark(): void {
    if (!this.remark.trim()) return;
    this.projectsApi.addActivity(this.editId, this.remark.trim()).subscribe((a) => {
      this.activities.update((l) => [a, ...l]);
      this.remark = '';
    });
  }

  exportXlsx(): void {
    this.dashboardApi.export(this.ownerFilter || undefined).subscribe((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qluxbd-projects.xlsx';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }
  simDrafts: { title: string; file: File | null }[] = [];

  onSimCountChange(): void {
    const count = Math.max(0, Math.min(200, Number(this.form.simulationCount) || 0));
    while (this.simDrafts.length < count) {
      this.simDrafts.push({ title: `Simulation ${this.simDrafts.length + 1}`, file: null });
    }
    if (this.simDrafts.length > count) {
      this.simDrafts.length = count;
    }
  }

  onDraftFile(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (this.simDrafts[index]) {
      this.simDrafts[index].file = file;
    }
  }

  currentProject(): Project | undefined {
    return this.projects().find((r) => r.id === this.editId);
  }

  uploadDrawing(simId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const description = window.prompt('Short description for this file (optional):') ?? undefined;
    this.simulationsApi.uploadDrawing(simId, file, description).subscribe({
      next: () => this.load(),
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
}