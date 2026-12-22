import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonAvatar,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonFooter,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ChatApi } from '../../../core/api/chat.api';
import { AuthService } from '../../../core/auth.service';
import type { ChatMessage, User } from '../../../core/models';

@Component({
  standalone: true,
  selector: 'app-chat',
  imports: [
    CommonModule,
    FormsModule,
    IonAvatar,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonFooter,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './chat.page.html',
})
export class ChatPage {
  private chatApi = inject(ChatApi);
  auth = inject(AuthService);

  users = signal<User[]>([]);
  selectedUser = signal<User | null>(null);
  messages = signal<ChatMessage[]>([]);
  loading = signal(false);
  sending = signal(false);
  draft = '';
  private timer: ReturnType<typeof setInterval> | null = null;

  ionViewWillEnter(): void {
    this.chatApi.chatUsers().subscribe({
      next: (list) => {
        this.users.set(list);
        if (!this.selectedUser() && list.length > 0) {
          this.selectUser(list[0]);
        }
      },
    });
    this.timer = setInterval(() => {
      if (this.selectedUser()) this.loadMessages(false);
    }, 5000);
  }

  ionViewWillLeave(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  selectUser(u: User): void {
    this.selectedUser.set(u);
    this.loadMessages(true);
  }

  loadMessages(showSpinner: boolean): void {
    const peer = this.selectedUser();
    if (!peer) return;
    if (showSpinner) this.loading.set(true);
    this.chatApi.chatMessages(peer.id).subscribe({
      next: (list) => {
        this.messages.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  isMe(senderId: string): boolean {
    return String(senderId) === String(this.auth.user()?.id);
  }

  send(): void {
    const peer = this.selectedUser();
    const text = this.draft.trim();
    if (!peer || !text || this.sending()) return;
    this.sending.set(true);
    this.chatApi.sendChatMessage(peer.id, text).subscribe({
      next: (msg) => {
        this.messages.update((list) => [...list, msg]);
        this.draft = '';
        this.sending.set(false);
      },
      error: () => this.sending.set(false),
    });
  }
}
