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
