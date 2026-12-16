export type Role = 'BD' | 'SUPER_ADMIN';
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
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
