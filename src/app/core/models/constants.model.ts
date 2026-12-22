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
