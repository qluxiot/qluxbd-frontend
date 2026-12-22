import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { ChatMessage, User } from '../models';

import { BaseApi } from './http-utils';

@Injectable({ providedIn: 'root' })
export class ChatApi extends BaseApi {
  chatUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/chat/users`);
  }
  chatMessages(peerId: string): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.base}/chat`, { params: { peerId } });
  }
  sendChatMessage(recipientId: string, content: string): Observable<ChatMessage> {
    return this.http.post<ChatMessage>(`${this.base}/chat`, { recipientId, content });
  }
}
