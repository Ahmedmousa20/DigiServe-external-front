import { Component, Input, Output, EventEmitter, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SplitButton } from 'primeng/splitbutton';
import { MenuItem } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { ServiceRouteHelper } from '@shared/config/service-routes.config';
import { ToastService } from '@core/services/shared/toast.service';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { APPLICATION_SERVICES_ENUM } from '@core/enums/application-services';
import { APPLICATION_PROCESS_ENUM } from '@core/enums/application_process_enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { REQUEST_PROCESS_TYPE_ENUM } from '@core/enums/request-process-type-enum';
import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

/**
 * Simple request item interface - just pass the data object
 */
export interface RequestItem {
  /** Service ID to determine available actions */
  fkServiceId?: number;
  /** Request number for navigation */
  requestNumber?: string;
  /** Application number for caching */
  applicationNumber?: string;
  /** Status ID for conditional actions */
  fkStatusId?: number;
  /** Process type of the request (new / modification / cancellation) */
  processId?: number;
  /** Parent request number, used when the request is a related (modification/cancellation) request */
  parentRequestNumber?: string;
  /** Event end date - modification/cancellation are not offered once it has passed */
  dueDateGregorian?: string | null;
  /** Consumptive only - a consumptive event spread over separate days has no single end date */
  isEventHeldOnSeparateDays?: boolean;
  /** Any additional properties */
  [key: string]: any;
}

/**
 * Simple configuration interface
 */
export interface ActionButtonsConfig {
  /** Back button route */
  backRoute?: string;
  /** Back button label key (optional - defaults to 'COMMON.BACK') */
  backLabelKey?: string;
  /** Request item for service-based actions */
  requestItem?: RequestItem;
  /** Additional custom actions */
  customActions?: MenuItem[];
  /** Whether to show action buttons */
  showActions?: boolean;
}

/**
 * Simplified service-aware action buttons component
 * Minimal configuration required from parent components
 */
@Component({
  selector: 'app-action-buttons',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule, SplitButton],
  templateUrl: './action-buttons.component.html',
  styleUrls: ['./action-buttons.component.scss'],
})
export class ActionButtonsComponent implements OnInit, OnDestroy {
  //#region Services & DI
  private router = inject(Router);
  private translateService = inject(TranslateService);
  private toastService = inject(ToastService);
  private dialog = inject(MatDialog);
  private nav = inject(DynamicNavigationService);
  private applicantService = inject(ApplicantInboxRequestService);
  private destroy$ = new Subject<void>();
  //#endregion

  //#region Inputs & Outputs
  @Input() config?: ActionButtonsConfig;
  @Input() backLabel: string = 'COMMON.BACK_TO_ORDERS';
  @Input() optionsLabel: string = 'COMMON.BUTTON_OPTIONS';
  @Input() downloadLabel: string = 'COMMON.ACTIONS.DOWNLOAD';
  @Input() editLabel: string = 'COMMON.ACTIONS.EDIT';
  @Input() copyLabel: string = 'COMMON.ACTIONS.DUPLICATE';
  @Input() cancelLabel: string = 'COMMON.ACTIONS.CANCEL';
  @Input() visaAttestationLabel: string = 'MY_ORDERS.ACTIONS.VISA_ATTESTATION';
  @Input() selfAssessmentLabel: string = 'COMMON.ACTIONS.SELF_ASSESSMENT';
  /** Translation key of an optional primary (green) action rendered next to the options menu. Empty = hidden. */
  @Input() primaryActionLabel: string = '';
  @Input() primaryActionDisabled: boolean = false;
  /** Translation key of an optional destructive (red) action, for removals. Empty = hidden. */
  @Input() dangerActionLabel: string = '';
  @Input() dangerActionDisabled: boolean = false;
  @Output() actionPerformed = new EventEmitter<{ action: string; item?: RequestItem }>();
  @Output() backClicked = new EventEmitter<void>();
  @Output() primaryActionClicked = new EventEmitter<void>();
  @Output() dangerActionClicked = new EventEmitter<void>();
  //#endregion

  //#region Variables & Properties
  currentActions: MenuItem[] = [];
  private actionsCache = new Map<string, MenuItem[]>();
  //#endregion

  //#region Lifecycle
  ngOnInit(): void {
    this.buildActions();

    // Rebuild actions when language changes
    this.translateService.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      // Clear cache when language changes to force rebuild with new translations
      this.actionsCache.clear();
      this.buildActions();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  //#endregion

  //#region Public Methods
  //#endregion

  //#region Event Handlers
  onBackClick(): void {
    this.backClicked.emit();
  }

  onPrimaryActionClick(): void {
    this.primaryActionClicked.emit();
  }

  onDangerActionClick(): void {
    this.dangerActionClicked.emit();
  }

  onMainActionClick(): void {
    // No default main action needed for preview page
    console.log('Main action clicked');
  }
  //#endregion

  //#region Action Building
  private buildActions(): void {
    if (!this.config?.requestItem) {
      this.currentActions = this.config?.customActions || [];
      return;
    }

    const item = this.config.requestItem;
    const cacheKey = `${item.applicationNumber}_${item.fkServiceId}_${this.translateService.currentLang}`;

    // Check cache first
    if (this.actionsCache.has(cacheKey)) {
      this.currentActions = this.actionsCache.get(cacheKey)!;
      return;
    }

    const actions: MenuItem[] = [];

    // Auto-generate service-based actions
    this.addServiceActions(actions, item);

    // Add custom actions
    if (this.config.customActions) {
      actions.push(...this.config.customActions);
    }

    // Fallback if no actions
    if (actions.length === 0) {
      actions.push({
        label: this.translateService.instant('COMMON.ACTIONS.NOT_AVAILABLE'),
        disabled: true,
      });
    }

    // Cache and set
    this.actionsCache.set(cacheKey, actions);
    this.currentActions = actions;
  }

  private addServiceActions(actions: MenuItem[], item: RequestItem): void {
    const serviceId = item.fkServiceId;
    if (!serviceId) return;

    // Order below mirrors the My Orders list menu.

    // Edit action - only if service supports it
    if (
      ServiceRouteHelper.hasCapability(serviceId, 'canEdit') &&
      this.shouldShowEditRequestAction(item)
    ) {
      actions.push({
        label: this.translateService.instant(this.editLabel),
        command: () => this.editRequest(item),
      });
    }

    // Copy/duplicate action - only if service supports it
    if (
      ServiceRouteHelper.hasCapability(serviceId, 'canDuplicate') &&
      this.shouldShowCopyAction(item)
    ) {
      actions.push({
        label: this.translateService.instant(this.copyLabel),
        command: () => this.duplicateRequest(item),
      });
    }

    // Cancel and other service-specific actions
    this.addServiceSpecificActions(actions, item);

    // Visa attestation request - mirrors the action offered in the My Orders list.
    // Unlike edit/cancel it does not depend on the event end date.
    if (this.shouldShowCreateVisaAction(item)) {
      actions.push({
        label: this.translateService.instant(this.visaAttestationLabel),
        command: () => this.goToVisaCreation(item),
      });
    }
  }

  /**
   * A modification or cancellation request may only be created while the event is still running,
   * i.e. its end date has not passed yet.
   *
   * A consumptive event held on separate days is exempt: its dates are kept per day rather than as
   * a single range, so there is no one end date to compare against.
   */
  private isDueDateNotEndedYet(item: RequestItem): boolean {
    const isConsumptive = item.fkServiceId === SERVICE_TYPE_ENUM.CONSUMPTIVE;

    if (isConsumptive && item.isEventHeldOnSeparateDays) return true;

    if (!item.dueDateGregorian) return isConsumptive;

    const dueDate = new Date(item.dueDateGregorian);
    if (Number.isNaN(dueDate.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate >= today;
  }

  private isEditableOrCancellableStatus(item: RequestItem): boolean {
    return (
      item.fkStatusId === APPLICATION_STATUS_ENUM.LicenseIssued ||
      item.fkStatusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements ||
      item.fkStatusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
      item.fkStatusId === APPLICATION_STATUS_ENUM.AwaitingForPreviewCivilDefens
    );
  }

  private shouldShowEditRequestAction(item: RequestItem): boolean {
    return this.isEditableOrCancellableStatus(item) && this.isDueDateNotEndedYet(item);
  }

  private shouldShowCancelAction(item: RequestItem): boolean {
    return this.isEditableOrCancellableStatus(item) && this.isDueDateNotEndedYet(item);
  }

  private shouldShowCopyAction(item: RequestItem): boolean {
    if (
      item.fkStatusId === APPLICATION_STATUS_ENUM.Draft ||
      item.fkStatusId === APPLICATION_STATUS_ENUM.RequestRejected
    ) {
      return false;
    }
    // Not every details page supplies processId yet; only enforce it when it is known.
    return item.processId === undefined || item.processId === REQUEST_PROCESS_TYPE_ENUM.NEW;
  }
  /**
   * A paid request of a visa-eligible service can spawn a visa attestation request, and a visa
   * attestation request can never spawn another one. Temporary-location commercial exhibitions
   * sit in the civil defense statuses after payment; visas are needed before the event starts,
   * so they must not wait for the civil defense files to be approved.
   */
  private shouldShowCreateVisaAction(item: RequestItem): boolean {
    if (item.processId === APPLICATION_PROCESS_ENUM.VISA_REQUEST) return false;

    return (
      (item.fkServiceId === SERVICE_TYPE_ENUM.COMMERCIAL ||
        item.fkServiceId === SERVICE_TYPE_ENUM.CONFERENCE ||
        item.fkServiceId === SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL ||
        item.fkServiceId === SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE ||
        item.fkServiceId === SERVICE_TYPE_ENUM.SEMINAR ||
        item.fkServiceId === SERVICE_TYPE_ENUM.FORUM) &&
      this.isEditableOrCancellableStatus(item)
    );
  }

  private addServiceSpecificActions(actions: MenuItem[], item: RequestItem): void {
    const serviceId = item.fkServiceId!;

    // Download action - only if service supports it
    // if (ServiceRouteHelper.hasCapability(serviceId, 'canDownload')) {
    //   actions.push({
    //     label: this.translateService.instant(this.downloadLabel),
    //     styleClass: 'menu-right pdf-option',
    //     command: () => this.downloadRequest(item),
    //   });
    // }

    // Cancel request action - only if service supports it
    if (
      ServiceRouteHelper.hasCapability(serviceId, 'canCancel') &&
      this.shouldShowCancelAction(item)
    ) {
      actions.push({
        label: this.translateService.instant(this.cancelLabel),
        styleClass: 'menu-left',
        command: () => this.cancelRequest(item),
      });
    }

    // Visa attestation action - only if service supports it
    // if (ServiceRouteHelper.hasCapability(serviceId, 'canVisaAttestation')) {
    //   actions.push({
    //     label: this.translateService.instant(this.visaAttestationLabel),
    //     styleClass: 'menu-right',
    //     command: () => this.visaAttestationRequest(item),
    //   });
    // }

    // Self assessment action - only if service supports it
    // if (ServiceRouteHelper.hasCapability(serviceId, 'canSelfAssessment')) {
    //   actions.push({
    //     label: this.translateService.instant(this.selfAssessmentLabel),
    //     styleClass: 'menu-left',
    //     command: () => this.selfAssessmentRequest(item),
    //   });
    // }
  }
  //#endregion

  //#region Action Handlers
  /**
   * Start a modification request for this request.
   * The backend is asked first whether a related request may be created, then routing is
   * delegated to DynamicNavigationService so previews and My Orders stay on the same route map.
   */
  private editRequest(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    this.startRelatedRequest(
      item,
      APPLICATION_PROCESS_ENUM.MODIFICATION_REQUEST,
      'MODIFICATION',
      () => {
        this.nav.navigate(item, true, false);
        this.actionPerformed.emit({ action: 'edit', item });
      }
    );
  }

  private duplicateRequest(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    const duplicateRoute = ServiceRouteHelper.getDuplicateRoute(item.fkServiceId!);
    if (!duplicateRoute) {
      this.showInfo('COMMON.MESSAGES.DUPLICATE_NOT_AVAILABLE');
      return;
    }

    // Handle different route patterns
    if (duplicateRoute.includes('informative/copy')) {
      this.router.navigate([`/${duplicateRoute}`, item.requestNumber, 'step', '1']);
    } else {
      this.router.navigate([`/${duplicateRoute}`, item.requestNumber]);
    }

    this.actionPerformed.emit({ action: 'duplicate', item });
  }

  private downloadRequest(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    const downloadRoute = ServiceRouteHelper.getDownloadRoute(item.fkServiceId!);
    if (downloadRoute) {
      this.router.navigate([`/${downloadRoute}/${item.requestNumber}`]);
    }

    this.actionPerformed.emit({ action: 'download', item });
  }

  /**
   * Start a cancellation request for this request. Mirrors {@link editRequest}.
   */
  private cancelRequest(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    this.startRelatedRequest(
      item,
      APPLICATION_PROCESS_ENUM.CANCELLATION_REQUEST,
      'CANCELLATION',
      () => {
        this.nav.navigate(item, false, true);
        this.actionPerformed.emit({ action: 'cancel', item });
      }
    );
  }

  /**
   * Ask the backend whether a related request (modification / cancellation) may be created,
   * then run `onAllowed` or show the returned reason.
   */
  private startRelatedRequest(
    item: RequestItem,
    processId: number,
    messageSuffix: 'MODIFICATION' | 'CANCELLATION',
    onAllowed: () => void
  ): void {
    this.applicantService
      .guaranteeRelatedRequestCreation(item.requestNumber!, processId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response?.data) {
            onAllowed();
          } else {
            this.openAlertModal(`COMMON.${response?.message}_${messageSuffix}`);
          }
        },
        error: (err) =>
          this.openAlertModal(`COMMON.${err?.error?.error?.messageKey}_${messageSuffix}`),
      });
  }

  private openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: messageKey,
      },
    });
  }

  private visaAttestationRequest(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    const visaAttestationRoute = ServiceRouteHelper.getVisaAttestationRoute(item.fkServiceId!);
    if (visaAttestationRoute) {
      this.router.navigate([`/${visaAttestationRoute}/${item.requestNumber}`]);
    }

    this.actionPerformed.emit({ action: 'visa-attestation', item });
  }

  private goToVisaCreation(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    this.applicantService
      .guaranteeRelatedRequestCreation(item.requestNumber, APPLICATION_PROCESS_ENUM.VISA_REQUEST)
      .subscribe({
        next: (response) => {
          if (response.data) {
            this.router.navigate([`visa/${item.fkServiceId}/${item.requestNumber}`]);
          } else {
            this.openAlertModal(`COMMON.${response.message}_MODIFICATION`);
          }
        },
        error: (err) => this.openAlertModal(`COMMON.${err.error.error.messageKey}_MODIFICATION`),
      });
  }

  private selfAssessmentRequest(item: RequestItem): void {
    if (!item.requestNumber) {
      this.showError('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    const selfAssessmentRoute = ServiceRouteHelper.getSelfAssessmentRoute(item.fkServiceId!);
    if (selfAssessmentRoute) {
      this.router.navigate([`/${selfAssessmentRoute}/${item.requestNumber}`]);
    }

    this.actionPerformed.emit({ action: 'self-assessment', item });
  }
  //#endregion

  //#region Helpers
  getBackButtonLabel(): string {
    return this.config?.backLabelKey || this.backLabel;
  }

  getOptionsLabel(): string {
    return this.optionsLabel;
  }

  private showError(messageKey: string): void {
    this.toastService?.messageService.add({
      severity: 'error',
      summary: this.translateService.instant('COMMON.ERROR'),
      detail: this.translateService.instant(messageKey),
    });
  }

  private showInfo(messageKey: string): void {
    this.toastService?.messageService.add({
      severity: 'info',
      summary: this.translateService.instant('COMMON.INFO'),
      detail: this.translateService.instant(messageKey),
    });
  }
  //#endregion
}
