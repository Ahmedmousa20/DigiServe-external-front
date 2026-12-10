import { Component, inject } from '@angular/core';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { ActivatedRoute, Router } from '@angular/router';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DateOnlyPipe } from '@shared/pipes/date-only.pipe';
import { MatDialog } from '@angular/material/dialog';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';
import { CancelRequestNotesModalComponent } from '@features/pages/meeting/shared-meeting-component/cancel-request-notes-modal/cancel-request-notes-modal/cancel-request-notes-modal.component';
import { NotesRequestModalComponent } from '@shared/notes-request-modal/notes-request-modal.component';
import { LINKED_ACCOUNT_STATUS_ENUM } from '@core/enums/linked-account-status-enum';
import { ReturnedRequestNoteService } from '@core/services/shared/returned-request-note.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { AuthModel } from '@shared/models/features/Login/auth-model';

@Component({
  selector: 'app-home-account-pending',
  imports: [TranslateModule, DateOnlyPipe],
  templateUrl: './home-account-pending.component.html',
  styleUrl: './home-account-pending.component.scss',
})
export class HomeAccountPendingComponent {
  //#region Properties
  account!: LinkedAccount;
  router = inject(ActivatedRoute);
  private routerNav = inject(Router);
  languageService = inject(LanguageService);
  private returnedRequestNoteService = inject(ReturnedRequestNoteService);
  private localStorageService = inject(LocalStorageService);
  private linkedAccountService = inject(LinkedAccountService);
  linkedAccountStatusEnum = LINKED_ACCOUNT_STATUS_ENUM;
  entitiesEnum = ENTITIES_ENUM;
  //#endregion
  private dialog = inject(MatDialog);
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  //#region Lifecycle Hooks
  ngOnInit() {
    this.account = this.router.snapshot.data['list'];
    // A freshly linked account isn't in the cached LINKED_ACCOUNTS list yet (the per-entity
    // create endpoints don't return the refreshed list). Merge the account resolved here — it
    // carries entityType + status — so the home-individual "continue as ..." buttons disable
    // and the header dropdown lists it. The header re-reads storage on navigation.
    this.syncLinkedAccountToStorage(this.account);
    // Drop any stale returned-for-completion note from a previous session.
    this.returnedRequestNoteService.clear();
    this.redirectIfAccountActivated(this.account);
  }
  //#endregion

  /**
   * Adds the just-loaded linked account to the cached LINKED_ACCOUNTS list, or replaces the
   * cached copy so its status stays current.
   */
  private syncLinkedAccountToStorage(account: LinkedAccount): void {
    if (!account?.id) return;
    const accounts =
      (this.localStorageService.get(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS) as LinkedAccount[]) || [];
    const index = accounts.findIndex((a) => a?.id === account.id);
    if (index === -1) {
      this.localStorageService.set(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS, [...accounts, account]);
      return;
    }
    const merged = [...accounts];
    merged[index] = {
      ...accounts[index],
      statusId: this.getStatusId(account),
      status: account.status,
    } as LinkedAccount;
    this.localStorageService.set(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS, merged);
  }

  /**
   * The session's CURRENT_LINKED_ACCOUNT is only written at login, so once the linking invoice is
   * paid (outside the app) it keeps the old "waiting for payment" status and every guard keeps
   * routing Home back to this page until the user logs out. The account resolved here is fresh
   * from the server — when it is already linked, re-issue the session for it (same call as the
   * header's account switch) and continue to the services home page.
   *
   * Only switches when this is the session's account (or the session has none), so a user
   * viewing another account's page is never moved out of their current one.
   */
  private redirectIfAccountActivated(account: LinkedAccount): void {
    if (!account?.id || this.getStatusId(account) !== LinkedAccountStatus.LINKED_ACCOUNT) return;

    const current = this.localStorageService.get(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT
    ) as LinkedAccount | null;
    if (current && current.id !== account.id) return;

    this.linkedAccountService.refreshLinkedAccount(account.id).subscribe({
      next: (data: AuthModel) => {
        if (!data?.currentLinkedAccount) return;
        this.localStorageService.set(
          LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT,
          data.currentLinkedAccount
        );
        this.localStorageService.set(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS, data.linkedAccounts ?? []);
        this.routerNav.navigate(['entity-home'], { replaceUrl: true }).then(() => {
          // The header only opens the notification connection when it starts with a current
          // account; reload so it does when the session had none before.
          if (!current) window.location.reload();
        });
      },
      error: (err) => console.error('Error refreshing activated linked account', err),
    });
  }

  private getStatusId(account: LinkedAccount): number {
    return account.status?.id ?? account.statusId;
  }

  //#region Helper Methods
  get statusId(): number {
    return this.getStatusId(this.account);
  }

  /**
   * The applicant-facing status label from the design. The backend names some statuses
   * differently (e.g. "بانتظار الاعتماد"), so those are overridden; others use the backend name.
   */
  get statusLabelKey(): string | null {
    switch (this.statusId) {
      case LINKED_ACCOUNT_STATUS_ENUM.PENDING:
        return 'LINKED_ACCOUNT.STATUS_PENDING';
      case LINKED_ACCOUNT_STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS:
        return 'LINKED_ACCOUNT.STATUS_PENDING_REQUIREMENTS';
      case LINKED_ACCOUNT_STATUS_ENUM.CanceledAccount:
        return 'LINKED_ACCOUNT.STATUS_CANCELED';
      default:
        return null;
    }
  }

  /** The message under the title, per status. */
  get descriptionKey(): string {
    switch (this.statusId) {
      case LINKED_ACCOUNT_STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS:
        return 'LINKED_ACCOUNT.DESCRIPTION_PENDING_REQUIREMENTS';
      case LINKED_ACCOUNT_STATUS_ENUM.WAITING_FOR_INVOICE_PAYMENT:
        return 'LINKED_ACCOUNT.DESCRIPTION_PENDING_PAYMENT';
      case LINKED_ACCOUNT_STATUS_ENUM.CanceledAccount:
        return 'LINKED_ACCOUNT.DESCRIPTION_CANCELED';
      default:
        return 'LINKED_ACCOUNT.DESCRIPTION';
    }
  }

  /** Badge colors per status, same palette as My Orders. */
  get statusStyle(): { badge: string; dot: string } {
    switch (this.statusId) {
      case LINKED_ACCOUNT_STATUS_ENUM.PENDING:
        return { badge: 'badge-blue', dot: 'dot-blue' };
      case LINKED_ACCOUNT_STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS:
      case LINKED_ACCOUNT_STATUS_ENUM.WAITING_FOR_INVOICE_PAYMENT:
        return { badge: 'badge-orange', dot: 'dot-orange' };
      case LINKED_ACCOUNT_STATUS_ENUM.LinkedAccount:
        return { badge: 'badge-green', dot: 'dot-green' };
      case LINKED_ACCOUNT_STATUS_ENUM.CanceledAccount:
        return { badge: 'badge-red', dot: 'dot-red' };
      default:
        return { badge: 'badge-gray', dot: 'dot-gray' };
    }
  }

  getLocalizedValueArAndEn(item: any, baseProperty: string): any {
    const isEnglish = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    const propName = isEnglish ? baseProperty : `${baseProperty}Ar`;
    return item[propName];
  }
  //#endregion

  //#region Actions
  openNotes(): void {
    this.dialog.open(NotesRequestModalComponent, {
      ...this.dialogSize,
      data: {
        cancelLinkedAccountNote: this.account.cancelLinkedAccountNote,
      },
    });
  }

  /**
   * Routes "استكمال الطلب" to the correct registration stepper for the account's entity type
   * and opens it in edit mode (loading the existing request by its requestId).
   *
   * NOTE: only Charitable Organization has the full edit flow wired so far. The other
   * entity types currently fall back to their base stepper route — replicate the
   * `.../edit/:requestId` pattern per type to enable edit mode for them too.
   */
  continueRequest(): void {
    const entityTypeId = this.account.entityType?.id ?? this.account.entityTypeId;
    const requestNumber = this.account.requestNumber;

    // Carry the licensing-authority note into the stepper's first step.
    this.returnedRequestNoteService.setNote(this.account.cancelLinkedAccountNote);

    switch (entityTypeId) {
      case this.entitiesEnum.CHARITABLE_ORGANIZATION:
        this.routerNav.navigate(['/chairitable-organization/edit', requestNumber]);
        break;
      case this.entitiesEnum.PROFFESSIONAL_SCIENTIFIC_ACCOUNT:
        this.routerNav.navigate(['/professional-scientific/edit', requestNumber]);
        break;
      case this.entitiesEnum.TRAINING_CENTER:
        this.routerNav.navigate(['/training-center/edit', requestNumber]);
        break;
      case this.entitiesEnum.GOVERNMENTAL_ORGANIZATION:
        this.routerNav.navigate(['/governmental-organization/edit', requestNumber]);
        break;
      case this.entitiesEnum.SPEAKERS:
        this.routerNav.navigate(['/speaker-register/edit', requestNumber]);
        break;
      case this.entitiesEnum.HOSTING_VENUE:
        this.routerNav.navigate(['/hosting-venues/edit', requestNumber]);
        break;
      case this.entitiesEnum.EXHIBITION_AND_CONVENTION_COMPANIES:
      case this.entitiesEnum.PRIVATE_SECTOR_COMPANIES:
      case this.entitiesEnum.AUCTION_COMPANIES:
        this.routerNav.navigate(['/register-company/edit', requestNumber]);
        break;
      default:
        console.warn('No edit route mapped for entity type', entityTypeId);
    }
  }

  //#endregion

  goToEntityHome(): void {
    this.routerNav.navigate(['home-individual']);
  }
}
