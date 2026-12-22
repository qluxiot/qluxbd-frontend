import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { DashboardSummary } from '../models';

import { BaseApi, clean } from './http-utils';

@Injectable({ providedIn: 'root' })
export class DashboardApi extends BaseApi {
  summary(ownerId?: string): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`, { params: clean({ ownerId }) });
  }
  export(ownerId?: string): Observable<Blob> {
    return this.http.get(`${this.base}/dashboard/export`, { params: clean({ ownerId }), responseType: 'blob' });
  }
}
