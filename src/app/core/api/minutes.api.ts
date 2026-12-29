import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MinuteMeeting {
  id: string;
  team: 'BD' | 'IOT';
  agenda: string;
  meetingDate?: string | null;
  venue?: string | null;
  discussions?: string | null;
  action?: string | null;
  customerType?: string | null;
  customerId?: string | number | null;
  projectId?: string | number | null;
  fileName?: string | null;
  createdBy?: { id: string; fullName: string; role: string } | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class MinutesApi {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  list(team: 'BD' | 'IOT'): Observable<MinuteMeeting[]> {
    return this.http.get<MinuteMeeting[]>(`${this.base}/minutes`, { params: { team } });
  }

  createBd(body: {
    agenda: string;
    meetingDate?: string;
    venue?: string;
    discussions?: string;
    action?: string;
    customerType?: string;
    customerId?: string;
    projectId?: string;
  }): Observable<MinuteMeeting> {
    return this.http.post<MinuteMeeting>(`${this.base}/minutes/bd`, body);
  }

  updateBd(
    id: string,
    body: {
      agenda?: string;
      meetingDate?: string;
      venue?: string;
      discussions?: string;
      action?: string;
      customerType?: string;
      customerId?: string;
      projectId?: string;
    },
  ): Observable<MinuteMeeting> {
    return this.http.patch<MinuteMeeting>(`${this.base}/minutes/bd/${id}`, body);
  }

  createIot(agenda: string, file: File): Observable<MinuteMeeting> {
    const fd = new FormData();
    fd.append('agenda', agenda);
    fd.append('file', file);
    return this.http.post<MinuteMeeting>(`${this.base}/minutes/iot`, fd);
  }

  download(id: string): Observable<Blob> {
    return this.http.get(`${this.base}/minutes/${id}/download`, { responseType: 'blob' });
  }
}
