import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';

import type { User } from './models';

const TOKEN_KEY = 'qlux_token';
const USER_KEY = 'qlux_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private nav = inject(NavController);
  readonly user = signal<User | null>(AuthService.readUser());
  readonly isAdmin = computed(() => this.user()?.role === 'SUPER_ADMIN');

  private static readUser(): User | null {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') as User | null;
    } catch {
      return null;
    }
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  login(email: string, password: string): Observable<{ accessToken: string; user: User }> {
    return this.http
      .post<{ accessToken: string; user: User }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((r) => {
          localStorage.setItem(TOKEN_KEY, r.accessToken);
          localStorage.setItem(USER_KEY, JSON.stringify(r.user));
          this.user.set(r.user);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
    void this.nav.navigateRoot('/login');
  }
}
