import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Activity, Project } from '../models';

import type { Params } from './http-utils';
import { BaseApi, clean } from './http-utils';

@Injectable({ providedIn: 'root' })
export class ProjectsApi extends BaseApi {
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
}
