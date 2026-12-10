import { inject, Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { UrlService } from './url.service';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';

export class NotificationAudit {
  id?: number;
  fKStatusId?: number;
  fKServiceId?: number;
  requestNumber?: string;
  serviceAr?: string;
  serviceEn?: string;
  statusAr?: string;
  statusEn?: string;
  fKUserProfileId?: string;
  fKLinkedAccountId?: string;
  creationDate?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private hubConnection!: signalR.HubConnection;
  private isStarted = false;

  private notificationSubject = new BehaviorSubject<NotificationAudit | null>(null);
  notification$ = this.notificationSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  private lastThreeSubject = new BehaviorSubject<NotificationAudit[]>([]);
  lastThree$ = this.lastThreeSubject.asObservable();

  protected urlService = inject(UrlService);

  private get hubUrl(): string {
    return this.urlService.URLS.BASE_URL + '/notificationhub';
  }

  constructor() { }

  // =============================
  // START CONNECTION
  // =============================
  async startConnection(linkedAccount: LinkedAccount): Promise<void> {
    if (this.isStarted) return;

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl, { withCredentials: true }) // cookies for auth
      .withAutomaticReconnect()
      .build();

    this.registerListeners(linkedAccount.id);
    this.registerReconnectEvents(linkedAccount);

    try {
      await this.hubConnection.start();
      console.log('SignalR Connected');

      this.isStarted = true;

      // Join the linked account group
      await this.joinLinkedAccountGroup(linkedAccount.requestId);

      // Load unread count and last three notifications
      await this.loadUnreadCount(linkedAccount.id);
      const lastThree = await this.getLastThree(linkedAccount.id);
      this.lastThreeSubject.next(lastThree);

    } catch (err) {
      console.error('Connection failed. Retrying...', err);
      setTimeout(() => this.startConnection(linkedAccount), 5000);
    }
  }

  // =============================
  // LISTENERS
  // =============================
  private registerListeners(linkedAccountId: number): void {
    this.hubConnection.on('ReceiveMessage', (data: NotificationAudit) => {
      console.log('Notification received:', data);
      this.notificationSubject.next(data);
      this.loadUnreadCount(linkedAccountId);
    });
  }

  // =============================
  // RECONNECT HANDLING
  // =============================
  private registerReconnectEvents(linkedAccount: LinkedAccount): void {
    this.hubConnection.onreconnecting(() => {
      console.warn('⚠ Reconnecting...');
    });

    this.hubConnection.onreconnected(async () => {
      console.log('Reconnected');
      await this.joinLinkedAccountGroup(linkedAccount.requestId);
      await this.loadUnreadCount(linkedAccount.id);
    });

    this.hubConnection.onclose(() => {
      console.warn('Connection Closed');
      this.isStarted = false;
    });
  }

  // =============================
  // JOIN LINKED ACCOUNT GROUP
  // =============================
  private async joinLinkedAccountGroup(linkedAccountRequestId: string): Promise<void> {
    try {
      await this.hubConnection.invoke('JoinGroup', linkedAccountRequestId);
      console.log(`Joined group ${linkedAccountRequestId}`);
    } catch (err) {
      console.error('Failed to join group:', err);
    }
  }

  // =============================
  // HUB METHODS
  // =============================
  async loadUnreadCount(linkedAccountId: number): Promise<void> {
    if (!linkedAccountId) return;

    try {
      const count = await this.hubConnection.invoke<number>(
        'GetUnreadCountByLinkedAccount',
        linkedAccountId
      );
      this.unreadCountSubject.next(count);
    } catch (err) {
      console.error('Failed to load unread count:', err);
      this.unreadCountSubject.next(0);
    }
  }

  async markAllAsRead(linkedAccountId: number): Promise<void> {
    if (!linkedAccountId) return;

    try {
      await this.hubConnection.invoke('MarkAllAsReadForLinkedAccount', linkedAccountId);
      this.unreadCountSubject.next(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  }

  async getLastThree(linkedAccountId: number): Promise<NotificationAudit[]> {
    if (!linkedAccountId) return [];

    try {
      return await this.hubConnection.invoke<NotificationAudit[]>(
        'GetLastThreeForLinkedAccount',
        linkedAccountId
      );
    } catch (error) {
      console.error('Error loading last three notifications:', error);
      return [];
    }
  }

  // =============================
  // STOP CONNECTION
  // =============================
  async stopConnection(): Promise<void> {
    if (!this.hubConnection) return;

    await this.hubConnection.stop();
    this.isStarted = false;
    console.log('SignalR Disconnected');
  }
}