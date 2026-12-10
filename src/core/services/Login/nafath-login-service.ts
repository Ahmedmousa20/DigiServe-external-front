import { inject, Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { UrlService } from '../url.service';
import { HttpClient } from '@angular/common/http';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { AuthService } from '../auth/auth.service';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';
import { AlertService } from '../shared/alert.service';

export interface LoginViaNafathRequest {
  transactionId: string;
  linkedAccountId: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class NafathAuthHubService {
  private readonly urlService = inject(UrlService);
  private readonly authService = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly alertService = inject(AlertService);

  private hubConnection?: signalR.HubConnection;
  private currentTransactionId: string | null = null;

  private authResponseSubject = new BehaviorSubject<AuthModel | null>(null);
  authResponse$ = this.authResponseSubject.asObservable();

  private connectionStateSubject = new BehaviorSubject<string>('disconnected');
  connectionState$ = this.connectionStateSubject.asObservable();

  async startConnection(): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    if (
      this.hubConnection?.state === signalR.HubConnectionState.Connecting ||
      this.hubConnection?.state === signalR.HubConnectionState.Reconnecting
    ) {
      return;
    }

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.urlService.URLS.BASE_URL}/login-hub`, { withCredentials: true })
      .withAutomaticReconnect()
      .build();

    this.registerListeners();
    this.registerReconnectEvents();

    try {
      await this.hubConnection.start();
      this.connectionStateSubject.next('connected');
      console.log('Nafath SignalR connected');
    } catch (error) {
      this.connectionStateSubject.next('disconnected');
      console.error('Failed to start Nafath SignalR connection', error);
      throw error;
    }
  }

  private registerListeners(): void {
    if (!this.hubConnection) return;

    this.hubConnection.on('FetchCredential', (data: AuthModel) => {
      console.log('Nafath auth response received:', data);
      this.authResponseSubject.next(data);
    });

    this.hubConnection.on('NafathLoginSuccessfullyAndNeedFetchCredential', () => {
      console.log('Nafath login success event received');
      void this.fetchCredentialFromBackend();
    });
  }

  private async fetchCredentialFromBackend(): Promise<void> {
    if (!this.currentTransactionId) {
      console.warn('No transactionId found, cannot fetch credential');
      return;
    }

    const payload: LoginViaNafathRequest = {
      transactionId: this.currentTransactionId,
      linkedAccountId: null,
    };

    this.authService.loginViaNafathSelection(payload).subscribe({
      next: (response: SingleResponseData<AuthModel>) => {
        this.authResponseSubject.next(response.data);
      },
      error: (error) => {
        const messageKey =
          error?.status === 0
            ? 'SERVER_INTERNAL_ERROR'
            : error?.error?.error?.messageKey || error?.error?.message || 'SERVER_INTERNAL_ERROR';

        this.alertService.showErrorMessage({
          messages: ['COMMON.' + messageKey],
        });
      },
    });
  }

  private registerReconnectEvents(): void {
    if (!this.hubConnection) return;

    this.hubConnection.onreconnecting(() => {
      this.connectionStateSubject.next('reconnecting');
      console.warn('Nafath SignalR reconnecting...');
    });

    this.hubConnection.onreconnected(async () => {
      this.connectionStateSubject.next('connected');
      console.log('Nafath SignalR reconnected');

      try {
        if (this.currentTransactionId) {
          await this.joinTransaction(this.currentTransactionId);
        }
      } catch (error) {
        console.error('Failed to rejoin transaction after reconnect', error);
      }
    });

    this.hubConnection.onclose(() => {
      this.connectionStateSubject.next('disconnected');
      console.warn('Nafath SignalR connection closed');
    });
  }

  async joinTransaction(transactionId: string): Promise<void> {
    if (!transactionId) {
      throw new Error('transactionId is required');
    }

    if (!this.hubConnection || this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      throw new Error('Hub connection is not connected');
    }

    if (this.currentTransactionId === transactionId) {
      return;
    }

    this.clearAuthResponse();
    this.currentTransactionId = transactionId;

    await this.hubConnection.invoke('JoinTransaction', transactionId);
    console.log(`Joined Nafath transaction group: ${transactionId}`);
  }

  async leaveTransaction(transactionId?: string): Promise<void> {
    const targetTransactionId = transactionId || this.currentTransactionId;
    if (!targetTransactionId || !this.hubConnection) {
      return;
    }

    try {
      if (this.hubConnection.state === signalR.HubConnectionState.Connected) {
        await this.hubConnection.invoke('LeaveTransaction', targetTransactionId);
        console.log(`Left Nafath transaction group: ${targetTransactionId}`);
      }
    } finally {
      if (this.currentTransactionId === targetTransactionId) {
        this.currentTransactionId = null;
      }

      this.clearAuthResponse();
    }
  }

  clearAuthResponse(): void {
    this.authResponseSubject.next(null);
  }

  async stopConnection(): Promise<void> {
    if (!this.hubConnection) {
      return;
    }

    try {
      if (this.currentTransactionId) {
        await this.leaveTransaction(this.currentTransactionId);
      }

      await this.hubConnection.stop();
    } finally {
      this.currentTransactionId = null;
      this.connectionStateSubject.next('disconnected');
      this.hubConnection = undefined;
      this.clearAuthResponse();
      console.log('Nafath SignalR disconnected');
    }
  }
}
