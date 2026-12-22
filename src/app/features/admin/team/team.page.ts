import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { UsersApi } from '../../../core/api/users.api';
import type { User } from '../../../core/models';

@Component({
  selector: 'app-team',
  templateUrl: 'team.page.html',
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonInputPasswordToggle,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonModal,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class TeamPage {
  private usersApi = inject(UsersApi);
  users = signal<User[]>([]);
  open = signal(false);
  error = signal('');
  form = { fullName: '', email: '', password: '', role: 'BD' };

  constructor() {
    this.load();
  }

  load(): void {
    this.usersApi.users().subscribe((u) => this.users.set(u));
  }

  toggle(u: User): void {
    this.usersApi.updateUser(u.id, { isActive: !u.isActive }).subscribe(() => this.load());
  }

  create(): void {
    this.error.set('');
    if (!this.form.fullName || !this.form.email || this.form.password.length < 8) {
      this.error.set('Name, email and a password of at least 8 characters are required');
      return;
    }
    this.usersApi.createUser(this.form).subscribe({
      next: () => {
        this.open.set(false);
        this.form = { fullName: '', email: '', password: '', role: 'BD' };
        this.load();
      },
      error: (e: { error?: { message?: string | string[] } }) =>
        this.error.set([e.error?.message ?? 'Failed'].flat().join(', ')),
    });
  }
}
