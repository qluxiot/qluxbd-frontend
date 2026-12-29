import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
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
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { CustomersApi } from '../../../core/api/customers.api';
import { MinutesApi, type MinuteMeeting } from '../../../core/api/minutes.api';
import { ProjectsApi } from '../../../core/api/projects.api';
import { AuthService } from '../../../core/auth.service';
import type { Customer, Project } from '../../../core/models';

@Component({
  standalone: true,
  selector: 'app-minutes',
  imports: [
    CommonModule,
    FormsModule,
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
    IonSearchbar,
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
  private customersApi = inject(CustomersApi);
  private projectsApi = inject(ProjectsApi);
  private toast = inject(ToastController);
  auth = inject(AuthService);

  selectedTeam: 'BD' | 'IOT' = 'BD';
  selectedCompanyId = '';
  items = signal<MinuteMeeting[]>([]);
  customers = signal<Customer[]>([]);
  projects = signal<Project[]>([]);
  loading = signal(false);
  saving = signal(false);

  bdModalOpen = signal(false);
  iotModalOpen = signal(false);
  customerPickerOpen = signal(false);
  editBdId = '';

  bdForm = { agenda: '', meetingDate: '', venue: '', discussions: '', action: '', customerType: '', customerId: '', projectId: '', picName: '' };
  iotForm: { agenda: string; file: File | null } = { agenda: '', file: null };

  ionViewWillEnter(): void {
    this.load();
    if (this.canAddBd()) {
      this.customersApi.customers().subscribe((c) => this.customers.set(c));
      this.projectsApi.projects({}).subscribe((p) => this.projects.set(p));
    }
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

  groupedBdMinutes(): { company: string; minutes: MinuteMeeting[] }[] {
    const groups = new Map<string, MinuteMeeting[]>();
    for (const m of this.items()) {
      if (this.selectedCompanyId && String(m.customerId) !== String(this.selectedCompanyId)) continue;
      const comp = this.companyName(m.customerId) || 'Other';
      if (!groups.has(comp)) groups.set(comp, []);
      groups.get(comp)!.push(m);
    }
    return Array.from(groups.entries()).map(([company, minutes]) => ({ company, minutes }));
  }

  canAddBd(): boolean {
    const r = this.auth.user()?.role;
    return r === 'BD' || r === 'SUPER_ADMIN';
  }

  canAddIot(): boolean {
    const r = this.auth.user()?.role;
    return r === 'IOT' || r === 'SUPER_ADMIN';
  }

  filteredPics() {
    const cust = this.customers().find((c) => String(c.id) === String(this.bdForm.customerId));
    const pics = cust?.pics ?? [];
    if (!this.bdForm.customerType) return pics;
    return pics.filter((p) => (p as { customerType?: string }).customerType === this.bdForm.customerType);
  }

  selectedCustomerName(): string {
    return this.customers().find((c) => String(c.id) === String(this.bdForm.customerId))?.companyName || '';
  }

  companyName(customerId?: string | number | null): string {
    if (!customerId) return '';
    return this.customers().find((c) => String(c.id) === String(customerId))?.companyName || '';
  }

  editBd(m: MinuteMeeting): void {
    this.editBdId = m.id;
    this.bdForm = {
      agenda: m.agenda ?? '',
      meetingDate: m.meetingDate ?? '',
      venue: m.venue ?? '',
      discussions: m.discussions ?? '',
      action: m.action ?? '',
      customerType: m.customerType ?? '',
      customerId: m.customerId ? String(m.customerId) : '',
      projectId: m.projectId ? String(m.projectId) : '',
      picName: '',
    };
    this.bdModalOpen.set(true);
  }

  saveBd(): void {
    if (!this.bdForm.agenda.trim()) {
      this.showToast('Agenda is required', 'danger');
      return;
    }
    this.saving.set(true);
    const req = this.editBdId ? this.api.updateBd(this.editBdId, this.bdForm) : this.api.createBd(this.bdForm);
    req.subscribe({
      next: () => {
        this.editBdId = '';
        this.bdForm = { agenda: '', meetingDate: '', venue: '', discussions: '', action: '', customerType: '', customerId: '', projectId: '', picName: '' };
        this.bdModalOpen.set(false);
        this.saving.set(false);
        this.showToast('Minute meeting saved');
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
