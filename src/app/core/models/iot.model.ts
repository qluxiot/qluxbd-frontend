import type { SimulationStatus } from './project.model';

export interface IotSimulationRecord {
  id: string;
  title: string;
  status: SimulationStatus;
  claimedAt?: string | null;
  completedAt?: string | null;
  projectName: string;
  projectCode: string;
  customerName: string;
  bdName: string;
}
export interface IotProfileStats {
  completedCount: number;
  pendingCount: number;
  completedSimulations?: IotSimulationRecord[];
  pendingSimulations?: IotSimulationRecord[];
}
export interface IotSummary {
  total: number;
  incomplete: number;
  pending: number;
  completed: number;
}
export interface IotLeaderRow {
  userId: string;
  fullName: string;
  pendingCount: number;
  completedCount: number;
}
