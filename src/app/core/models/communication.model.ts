import type { Role } from './user.model';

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
  projectId?: string | null;
  createdAt: string;
}
