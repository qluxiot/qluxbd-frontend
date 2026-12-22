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
