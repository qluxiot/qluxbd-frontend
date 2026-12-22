import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { User } from '../models';

import { BaseApi } from './http-utils';

@Injectable({ providedIn: 'root' })
export class UsersApi extends BaseApi {
  users(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/users`);
  }
  createUser(b: unknown): Observable<User> {
    return this.http.post<User>(`${this.base}/users`, b);
  }
  updateUser(id: string, b: unknown): Observable<User> {
    return this.http.patch<User>(`${this.base}/users/${id}`, b);
  }
  updateMyProfile(b: {
    fullName?: string;
    email?: string;
    currentPassword?: string;
    password?: string;
    avatarUrl?: string | null;
  }): Observable<User> {
    return this.http.patch<User>(`${this.base}/users/me`, b);
  }
}
