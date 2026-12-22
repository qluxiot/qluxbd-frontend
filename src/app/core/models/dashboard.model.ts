import type { IotSummary, IotLeaderRow } from './iot.model';
import type { Project } from './project.model';

export interface LeaderRow {
  userId: string;
  fullName: string;
  totalCustomers: number;
  activeProjects: number;
  pipelineValue: number;
  closedWonValue: number;
  overdueFollowUps: number;
}
export interface DashboardSummary {
  pipelineValue: number;
  closedWonValue: number;
  activeProjects: number;
  followUpsDue: number;
  followUps: Project[];
  leaderboard?: LeaderRow[];
  iotSummary?: IotSummary;
  iotLeaderboard?: IotLeaderRow[];
}
