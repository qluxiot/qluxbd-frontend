import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonMenuButton,
  IonModal,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { CustomersApi } from '../../../core/api/customers.api';
import { UsersApi } from '../../../core/api/users.api';
import { AuthService } from '../../../core/auth.service';
import type { Customer, Pic, User } from '../../../core/models';
import { myr } from '../../../core/models';

const blankPic = (): Pic => ({ fullName: '', phoneNumber: '', email: '', designation: '' });

@Component({
  selector: 'app-customers',
  templateUrl: 'customers.page.html',
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonMenuButton,
    IonModal,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class CustomersPage {
  private customersApi = inject(CustomersApi);
  private usersApi = inject(UsersApi);
  auth = inject(AuthService);
  customers = signal<Customer[]>([]);
  users = signal<User[]>([]);
  open = signal(false);
  error = signal('');
  search = '';
  editId = '';
  form = { companyName: '', address: '', stateRegion: '', ownerId: '' };
  pics: Pic[] = [blankPic(), blankPic(), blankPic()];
  fmt = myr;

  constructor() {
    if (this.auth.isAdmin()) this.usersApi.users().subscribe((u) => this.users.set(u));
    this.load();
  }

  load(): void {
    this.customersApi.customers(this.search || undefined).subscribe((c) => this.customers.set(c));
  }

  edit(c?: Customer): void {
    this.error.set('');
    this.editId = c?.id ?? '';
    this.form = {
      companyName: c?.companyName ?? '',
      address: c?.address ?? '',
      stateRegion: c?.stateRegion ?? '',
      ownerId: c?.ownerId ?? '',
    };
    this.pics = [0, 1, 2].map((i) => ({ ...blankPic(), ...(c?.pics?.[i] ?? {}) }));
    this.open.set(true);
  }

  save(): void {
    const [p1] = this.pics;
    if (!this.form.companyName || !this.form.address) {
      this.error.set('Company name and address are required');
      return;
    }
    if (!p1.fullName || !p1.phoneNumber || !p1.email) {
      this.error.set('PIC 1 name, phone and email are required');
      return;
    }
    const pics = this.pics
      .filter((p, i) => i === 0 || p.fullName || p.phoneNumber || p.email)
      .map((p) => ({
        fullName: p.fullName,
        phoneNumber: p.phoneNumber,
        email: p.email,
        ...(p.designation ? { designation: p.designation } : {}),
      }));
    if (pics.some((p) => !p.fullName || !p.phoneNumber || !p.email)) {
      this.error.set('Each PIC needs name, phone and email');
      return;
    }
    const body: Record<string, unknown> = { companyName: this.form.companyName, address: this.form.address, pics };
    if (this.form.stateRegion) body['stateRegion'] = this.form.stateRegion;
    if (this.auth.isAdmin() && this.form.ownerId) body['ownerId'] = this.form.ownerId;
    const req = this.editId ? this.customersApi.updateCustomer(this.editId, body) : this.customersApi.createCustomer(body);
    req.subscribe({
      next: () => {
        this.open.set(false);
        this.load();
      },
      error: (e: { error?: { message?: string | string[] } }) =>
        this.error.set([e.error?.message ?? 'Failed'].flat().join(', ')),
    });
  }

  remove(): void {
    if (!confirm('Delete this customer?')) return;
    this.customersApi.deleteCustomer(this.editId).subscribe({
      next: () => {
        this.open.set(false);
        this.load();
      },
      error: (e: { error?: { message?: string } }) => this.error.set(e.error?.message ?? 'Failed'),
    });
  }
}
