export type Role = 'BD' | 'IOT' | 'SUPER_ADMIN';
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive?: boolean;
  avatarUrl?: string | null;
  createdAt?: string;
}
export interface ChatMessage {
  id: string;
  senderId: string;
  sender?: { id: string; fullName: string; role: Role; avatarUrl?: string | null };
  content: string;
  createdAt: string;
}
export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
export interface Pic {
  id?: string;
  picOrder?: number;
  fullName: string;
  phoneNumber: string;
  email: string;
  designation?: string;
}
export interface Customer {
  id: string;
  customerCode: string;
  companyName: string;
  address: string;
  stateRegion?: string;
  ownerId: string;
  owner?: { id: string; fullName: string };
  pics: Pic[];
  projectCount?: number;
  totalValue?: number;
}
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
export const STAGES: { name: string; progress: number }[] = [
  { name: 'Lead / Inquiry', progress: 10 },
  { name: 'Site Survey / Lux Simulation', progress: 20 },
  { name: 'Quotation Sent', progress: 35 },
  { name: 'Technical Eval / POC', progress: 50 },
  { name: 'Negotiation', progress: 65 },
  { name: 'Closed Won (PO Received)', progress: 75 },
  { name: 'Delivery & Installation', progress: 85 },
  { name: 'Testing & Commissioning (T&C)', progress: 95 },
  { name: 'Completed', progress: 100 },
  { name: 'Closed Lost', progress: 0 },
];
export const PRODUCTS = ['Solar LED Streetlight', 'Zhaga LCU', 'Smart Pole', 'LED Streetlight', 'Other'];
export function stageProgress(stage: string): number {
  return STAGES.find((s) => s.name === stage)?.progress ?? 0;
}
export const myr = (n: number | undefined | null): string =>
  new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR' }).format(n ?? 0);
