import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subscription, interval } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

import { AuthService } from '@core/services/auth/auth.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LanguageService } from '@core/services/shared/language.service';
import { AlertService } from '@core/services/shared/alert.service';

import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';

import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { LoginViaNafathModel } from '@shared/models/features/Login/login-via-nafath-model';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';

import { NafathAuthHubService } from '@core/services/Login/nafath-login-service';
import { NafazLoginTypeModalComponent } from '../nafaz-login-type-modal/nafaz-login-type-modal.component';

@Component({
  selector: 'app-nafaz-confirmation-code',
  standalone: true,
  imports: [NgIf, TranslateModule],
  templateUrl: './nafaz-confirmation-code.component.html',
  styleUrl: './nafaz-confirmation-code.component.scss',
})
export class NafazConfirmationCodeComponent implements OnInit, OnDestroy {
  route = inject(ActivatedRoute);
  router = inject(Router);
  dialog = inject(MatDialog);
  authService = inject(AuthService);
  localStorageService = inject(LocalStorageService);
  languageService = inject(LanguageService);
  alertService = inject(AlertService);
  nafathHubService = inject(NafathAuthHubService);

  code!: string;
  nationalId!: string;
  transactionId!: string;

  resendDisabled = false;
  resendSecondsLeft = 0;
  resendSub?: Subscription;
  authHubSub?: Subscription;
  routeSub?: Subscription;

  loading = false;
  private isAccountsDialogOpen = false;

  private dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  ngOnInit(): void {
    this.startResendTimer(60);

    this.routeSub = this.route.paramMap.subscribe((pm) => {
      this.nationalId = pm.get('nationalId') as string;
      this.code = pm.get('code') as string;
      this.transactionId = pm.get('transactionId') as string;

      if (this.transactionId) {
        void this.startSignalRFlow();
      }
    });
  }

  private async startSignalRFlow(): Promise<void> {
    try {
      await this.nafathHubService.startConnection();
      await this.nafathHubService.joinTransaction(this.transactionId);
      this.authHubSub?.unsubscribe();
      this.authHubSub = this.nafathHubService.authResponse$.subscribe((data) => {
        if (!data) return;
        this.handleSuccessfulLogin(data);
      });
    } catch (error) {
      console.error('Failed to initialize Nafath SignalR flow', error);
      this.alertService.showErrorMessage({
        messages: ['COMMON.SERVER_INTERNAL_ERROR'],
      });
    }
  }

  goToLoginPage(): void {
    this.router.navigate(['nafaz']);
  }

  reSend(): void {
    if (this.resendDisabled) return;

    this.loading = true;

    this.authService.sendCodeViaNafath(this.nationalId).subscribe({
      next: async (response: SingleResponseData<LoginViaNafathModel>) => {
        this.loading = false;

        if (!response?.data) return;

        this.code = response.data.code;
        this.transactionId = response.data.transactionId;

        this.refreshRoute();
        this.startResendTimer(60);

        try {
          await this.nafathHubService.leaveTransaction();
          await this.nafathHubService.joinTransaction(this.transactionId);
        } catch (error) {
          console.error('Failed to rejoin Nafath transaction group', error);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error(error);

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

  private handleSuccessfulLogin(data: AuthModel): void {
    if (!data) return;

    if (!data.currentLinkedAccount && data.linkedAccounts?.length > 0) {
      if (this.isAccountsDialogOpen) return;

      this.isAccountsDialogOpen = true;
      this.openLinkedAccountsDialog(data.linkedAccounts);
      return;
    }

    if (!data.isAuthenticated) {
      return;
    }

    this.localStorageService.set(LOCALSTORAGE_ENUM.FULLNAME, data.fullName);
    this.localStorageService.set(LOCALSTORAGE_ENUM.FULLNAME_AR, data.fullNameAr);
    this.localStorageService.set(LOCALSTORAGE_ENUM.PHONE_NUMBER, data.phoneNumber);
    this.localStorageService.set(LOCALSTORAGE_ENUM.EMAIL, data.currentLinkedAccount?.email);
    this.localStorageService.set(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS, data.linkedAccounts ?? []);
    this.localStorageService.set(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT,
      data.currentLinkedAccount ?? null
    );
    this.localStorageService.set(LOCALSTORAGE_ENUM.STILL_LOGED_IN, true);

    if (data.privileges?.length) {
      localStorage.setItem(
        'userPrivileges',
        JSON.stringify(data.privileges.map((p: any) => p.fkPrivilegeId))
      );
    }

    if (!data.currentLinkedAccount) {
      this.router.navigate(['home-individual']);
      return;
    }

    this.navigateBasedOnLinkedAccount(data.currentLinkedAccount);
  }

  private navigateBasedOnLinkedAccount(account: LinkedAccount): void {
    switch (account.statusId) {
      case LinkedAccountStatus.WAITING_FOR_LINKED:
      case LinkedAccountStatus.WAITING_FOR_INVOICE_PAYMENT:
      case LinkedAccountStatus.PENDING_COMPLETION_OF_REQUIREMENTS:
      case LinkedAccountStatus.CANCELED_ACCOUNT:
        this.router.navigate([`home-account-pending/${account.id}`]);
        break;

      // case LinkedAccountStatus.CANCELED_ACCOUNT:
      //   this.router.navigate(['home-individual']);
      //   break;

      case LinkedAccountStatus.LINKED_ACCOUNT:
        this.router.navigate(['entity-home']);
        break;

      default:
        this.router.navigate(['home-individual']);
        break;
    }
  }

  private openLinkedAccountsDialog(linkedAccounts: LinkedAccount[]): void {
    const dialogRef = this.dialog.open(NafazLoginTypeModalComponent, {
      ...this.dialogSize,
      disableClose: true,
      data: { linkedAccounts },
    });

    dialogRef.afterClosed().subscribe((selectedId: number | null) => {
      this.isAccountsDialogOpen = false;

      if (!selectedId || selectedId <= 0) return;

      this.completeLoginWithLinkedAccount(selectedId);
    });
  }

  private completeLoginWithLinkedAccount(linkedAccountId: number): void {
    this.loading = true;

    const payload = {
      transactionId: this.transactionId,
      linkedAccountId,
    };

    this.authService.loginViaNafathSelection(payload).subscribe({
      next: (response: SingleResponseData<AuthModel>) => {
        this.loading = false;

        if (response?.data) {
          this.handleSuccessfulLogin(response.data);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error logging in with linked account:', error);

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

  localize(item: any, field: string): string {
    return this.languageService.getLocalizedValueDynamic(item, field);
  }

  isArabic(): boolean {
    return this.languageService.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) === 'ar';
  }

  translate(ar: string, en: string): string {
    return this.isArabic() ? ar : en;
  }

  private startResendTimer(seconds: number): void {
    this.resendSub?.unsubscribe();

    this.resendDisabled = true;
    this.resendSecondsLeft = seconds;

    this.resendSub = interval(1000).subscribe(() => {
      this.resendSecondsLeft--;

      if (this.resendSecondsLeft <= 0) {
        this.resendDisabled = false;
        this.resendSub?.unsubscribe();
        this.resendSub = undefined;
      }
    });
  }

  refreshRoute(): void {
    if (!this.nationalId || !this.transactionId) return;

    this.router.navigate(
      ['/nafaz-confirmation-code', this.code, this.nationalId, this.transactionId],
      { replaceUrl: true }
    );
  }

  async ngOnDestroy(): Promise<void> {
    this.resendSub?.unsubscribe();
    this.authHubSub?.unsubscribe();
    this.routeSub?.unsubscribe();
    await this.nafathHubService.stopConnection();
  }
}
