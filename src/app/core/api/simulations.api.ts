import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { IotProfileStats, Project, ProjectSimulation } from '../models';

import { BaseApi, clean } from './http-utils';

/** IOT queue + simulation lifecycle (claim → drawing → report → revise). */
@Injectable({ providedIn: 'root' })
export class SimulationsApi extends BaseApi {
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
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/drawing`, this.form(file, description));
  }
  downloadDrawing(simId: string): Observable<Blob> {
    return this.http.get(`${this.base}/projects/simulations/${simId}/drawing`, { responseType: 'blob' });
  }
  completeSimulation(simId: string, file: File, description?: string): Observable<ProjectSimulation> {
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/complete`, this.form(file, description));
  }
  reviseSimulation(simId: string, file: File, description?: string): Observable<ProjectSimulation> {
    return this.http.post<ProjectSimulation>(`${this.base}/projects/simulations/${simId}/revise`, this.form(file, description));
  }
  downloadReport(reportId: string): Observable<Blob> {
    return this.http.get(`${this.base}/projects/simulations/reports/${reportId}/download`, { responseType: 'blob' });
  }

  private form(file: File, description?: string): FormData {
    const fd = new FormData();
    fd.append('file', file);
    if (description) fd.append('description', description);
    return fd;
  }
}
