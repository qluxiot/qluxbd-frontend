import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonInput, IonInputPasswordToggle, IonItem } from '@ionic/angular';

import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrl: 'login.page.scss',
  imports: [FormsModule, IonButton, IonContent, IonInput, IonInputPasswordToggle, IonItem],
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  email = '';
  password = '';
  error = signal('');
  busy = signal(false);

  submit(): void {
    this.error.set('');
    this.busy.set(true);
    this.auth.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.busy.set(false);
        void this.router.navigateByUrl('/home');
      },
      error: (err: { status?: number; error?: { message?: string | string[] } }) => {
        this.busy.set(false);
        if (err.status === 0) {
          this.error.set('Cannot connect to server. Please ensure the backend is running.');
        } else if (err.status === 401) {
          this.error.set('Invalid username or password');
        } else {
          this.error.set([err.error?.message ?? 'Login failed'].flat().join(', '));
        }
      },
    });
  }
}
