import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import type { Activity, AppNotification, ChatMessage, Customer, DashboardSummary, IotProfileStats, Project, ProjectSimulation, User } from './models';

type Params = Record<string, string | undefined>;
const clean = (p: Params): Record<string, string> =>
  Object.fromEntries(Object.entries(p).filter(([, v]) => !!v)) as Record<string, string>;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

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

  customers(search?: string): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.base}/customers`, { params: clean({ search }) });
  }
  createCustomer(b: unknown): Observable<Customer> {
    return this.http.post<Customer>(`${this.base}/customers`, b);
  }
  updateCustomer(id: string, b: unknown): Observable<Customer> {
    return this.http.patch<Customer>(`${this.base}/customers/${id}`, b);
  }
  deleteCustomer(id: string): Observable<object> {
    return this.http.delete(`${this.base}/customers/${id}`);
  }

  projects(q: Params): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.base}/projects`, { params: clean(q) });
  }
  project(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.base}/projects/${id}`);
  }
  createProject(b: unknown): Observable<Project> {
    return this.http.post<Project>(`${this.base}/projects`, b);
  }
  updateProject(id: string, b: unknown): Observable<Project> {
    return this.http.patch<Project>(`${this.base}/projects/${id}`, b);
  }
  deleteProject(id: string): Observable<object> {
    return this.http.delete(`${this.base}/projects/${id}`);
  }
  addActivity(id: string, remarks: string): Observable<Activity> {
    return this.http.post<Activity>(`${this.base}/projects/${id}/activities`, { remarks });
  }

  iotProjects(search?: string): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.base}/projects/iot`, { params: clean({ search }) });
  }
  iotStats(): Observable<IotProfileStats> {
    return this.http.get<IotProfileStats>(`${this.base}/projects/iot/stats`);
  }
  claimSimulation(simId: string): Observable<ProjectSimulation> {
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/claim`, {});
  }
  cancelSimulation(simId: string): Observable<ProjectSimulation> {
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/cancel`, {});
  }
  uploadDrawing(simId: string, file: File, description?: string): Observable<ProjectSimulation> {
    const fd = new FormData();
    fd.append('file', file);
    if (description) fd.append('description', description);
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/drawing`, fd);
  }
  downloadDrawing(simId: string): Observable<Blob> {
    return this.http.get(`${this.base}/projects/simulations/${simId}/drawing`, { responseType: 'blob' });
  }
  completeSimulation(simId: string, file: File, description?: string): Observable<ProjectSimulation> {
    const fd = new FormData();
    fd.append('file', file);
    if (description) fd.append('description', description);
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/complete`, fd);
  }
  reviseSimulation(simId: string, file: File, description?: string): Observable<ProjectSimulation> {
    const fd = new FormData();
    fd.append('file', file);
    if (description) fd.append('description', description);
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/revise`, fd);
  }
  downloadReport(reportId: string): Observable<Blob> {
    return this.http.get(`${this.base}/projects/simulations/reports/${reportId}/download`, { responseType: 'blob' });
  }

  summary(ownerId?: string): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`, { params: clean({ ownerId }) });
  }
  export(ownerId?: string): Observable<Blob> {
    return this.http.get(`${this.base}/dashboard/export`, { params: clean({ ownerId }), responseType: 'blob' });
  }

  chatUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/chat/users`);
  }
  chatMessages(peerId: string): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.base}/chat`, { params: { peerId } });
  }
  sendChatMessage(recipientId: string, content: string): Observable<ChatMessage> {
    return this.http.post<ChatMessage>(`${this.base}/chat`, { recipientId, content });
  }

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
