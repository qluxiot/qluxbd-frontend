import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { AppNotification } from '../models';

import { BaseApi } from './http-utils';

@Injectable({ providedIn: 'root' })
export class NotificationsApi extends BaseApi {
  notifications(): Observable<{ items: AppNotification[]; unreadCount: number }> {
    return this.http.get<{ items: AppNotification[]; unreadCount: number }>(`${this.base}/notifications`);
  }
  markNotificationRead(id: string): Observable<{ ok: boolean }> {
    return this.http.patch<{ ok: boolean }>(`${this.base}/notifications/${id}/read`, {});
  }
  markAllNotificationsRead(): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(`${this.base}/notifications/read-all`, {});
  }
}
