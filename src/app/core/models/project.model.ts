import type { Pic } from './customer.model';

export type SimulationStatus = 'INCOMPLETE' | 'PENDING' | 'COMPLETED';
export interface SimulationReport {
  id: string;
  simulationId: string;
  version: number;
  label: string;
  fileName: string;
  description?: string | null;
  createdAt: string;
}
export interface ProjectSimulation {
  id: string;
  projectId: string;
  simulationNumber: number;
  title: string;
  status: SimulationStatus;
  assignedToId?: string | null;
  assignedTo?: { id: string; fullName: string } | null;
  claimedAt?: string | null;
  completedAt?: string | null;
  drawingFileName?: string | null;
  drawingDescription?: string | null;
  reports?: SimulationReport[];
}
export interface Activity {
  id: string;
  projectId: string;
  userId: string;
  user?: { fullName: string };
  remarks: string;
  stageSnapshot: string;
  createdAt: string;
}
export interface Project {
  id: string;
  projectCode: string;
  customerId: string;
  customer?: { id: string; customerCode: string; companyName: string; pics: Pic[] };
  ownerId: string;
  owner?: { id: string; fullName: string };
  projectName: string;
  siteLocation: string;
  productsOffered: string[];
  projectValue: number;
  startDate?: string | null;
  estimatedCompletionDate?: string | null;
  stage: string;
  progressPercentage: number;
  lostReason?: string | null;
  nextFollowUpDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
  activities?: Activity[];
  simulations?: ProjectSimulation[];
}
