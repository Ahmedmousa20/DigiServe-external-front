import { dateAfterValidator } from '@core/utils/general-helper';
import { Component, DebugElement, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { MatDialog } from '@angular/material/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { TabsModule } from 'primeng/tabs';
import { RatingModule } from 'primeng/rating';
import { SplitButton } from 'primeng/splitbutton';
import * as XLSX from 'xlsx';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@core/abstracts/base-components/base-list/base-list.component';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';
import { ApplicationInboxRequestFilter } from '@shared/models/Services/applicantInboxRequest-filter';
import { LanguageService } from '@core/services/shared/language.service';
import { StatusSplitedbycommaService } from '@shared/models/shared/services/splited-by-comma.service';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { ServiceEntityType } from '@shared/models/shared/service/service-entity-type';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { ApplicationInboxRequestStatus } from '@shared/models/shared/status/application-inbox-request-status';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Router } from '@angular/router';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { ToastService } from '@core/services/shared/toast.service';
import { ServiceRouteHelper } from '@shared/config/service-routes.config';
import { REQUEST_PROCESS_TYPE_ENUM } from '@core/enums/request-process-type-enum';
import { UpdateSpeakersInfoModalComponent } from '@features/pages/forum/shared/update-speakers-info-modal/update-speakers-info-modal.component';
import { UploadAttatchmentModalComponent } from '@features/pages/exhibition/upload-attatchment-modal/upload-attatchment-modal.component';
import { APPLICATION_PROCESS_ENUM } from '@core/enums/application_process_enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { VisaApplicationValidationOrderComponent } from '../visa-application-validation-order/visa-application-validation-order.component';
import { SafetyAndCivilDefenseRequirementsModalComponent } from '../safety-and-civil-defense-requirements-modal/safety-and-civil-defense-requirements-modal.component';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

@Component({
  selector: 'app-my-orders',
  standalone: true,

  imports: [
    Breadcrumb,
    InputTextModule,
    TableModule,
    CommonModule,
    PaginatorModule,
    DatePickerModule,
    FormsModule,
    Select,
    TabsModule,
    RatingModule,
    SplitButton,
    TranslateModule,
    TranslateModule,
    VisaApplicationValidationOrderComponent,
  ],
  templateUrl: './my-orders.component.html',
  styleUrl: './my-orders.component.scss',
})
export class MyOrdersComponent extends BaseListComponent<
  ApplicantInboxRequest,
  MyOrdersComponent,
  ApplicantInboxRequestService,
  ApplicationInboxRequestFilter
> {
  constructor() {
    super();
  }

  override openDialog(_item: ApplicantInboxRequest): void {
    throw new Error('Method not implemented.');
  }
  //#region services & DI
  localStorageService = inject(LocalStorageService);
  router = inject(Router);
  applicantService = inject(ApplicantInboxRequestService);
  override langService = inject(LanguageService);
  Splitedbycomma = inject(StatusSplitedbycommaService);
  serviceEntityTypeService = inject(ServiceService);
  // serviceOptions: ServiceEntityType[] = [];
  selectedServiceId: number | null = null;
  nav = inject(DynamicNavigationService);
  toastService = inject(ToastService);

  dialog = inject(MatDialog);

  override get service(): ApplicantInboxRequestService {
    return this.applicantService;
  }

  //#endregion
  //#region variables
  enumService = inject(EnumService);
  APPLICATION_STATUS_ENUM = APPLICATION_STATUS_ENUM;

  underProcessingStatuses: number[] = [
    this.APPLICATION_STATUS_ENUM.UnderProcessing,
    this.APPLICATION_STATUS_ENUM.PendingRequestSelection,
    this.APPLICATION_STATUS_ENUM.AwaitingResponsibleDecision,
    this.APPLICATION_STATUS_ENUM.AwaitingManagerDecision,
    this.APPLICATION_STATUS_ENUM.AwaitingGeneralManagerDecision,
    this.APPLICATION_STATUS_ENUM.ReturnedAfterCompletingRequirements,
    this.APPLICATION_STATUS_ENUM.AwaitingModification,
    this.APPLICATION_STATUS_ENUM.ReturnedAfterModification,
  ];
  // Add this variable
  processOptions: { label: string; value: number }[] = [];
  serviceOptions: { label: string; value: number }[] = [];
  selectedStatusId: number | null = null;

  statusOptions: { label: string; value: number }[] = [];

  activationOptions: ApplicationInboxRequestStatus[] = [];

  filterModel: ApplicationInboxRequestFilter = new ApplicationInboxRequestFilter();
  appliedFilterModel: ApplicationInboxRequestFilter = new ApplicationInboxRequestFilter();
  items: MenuItem[] | undefined;
  private servicesCache: ServiceEntityType[] = [];
  private statusCache: any[] = [];
  private processCache: any[] = [];
  // Cache for actions to avoid recreating them on every call. Keyed by the item itself because
  // the commands capture it: a reloaded list brings new items, so stale status/docs are not reused
  private actionsCache = new WeakMap<ApplicantInboxRequest, MenuItem[]>();

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  //#endregion

  //#region lifecycle & overrides

  override initListComponent(): void {
    this.clearLocalStorage();
    const resolved = this.activatedRoute.snapshot.data['inbox'];

    if (resolved) {
      this.list = resolved.list ?? [];
      this.paginationInfo = resolved.paginationInfo ?? null;
      this.appliedFilterModel = { ...this.filterModel };
    }

    this.loadStatusOptions();
    this.loadServiceTypes();
    this.loadProcessOptions();
    this.langService.languageChanged$.subscribe(() => {
      this.rebuildServiceOptions();
      this.rebuildStatusOptions();
      this.rebuildProcessOptions();
    });
  }

  loadServiceTypes() {
    this.serviceEntityTypeService.load().subscribe({
      next: (list) => {
        this.servicesCache = list.filter((item) => item.isActive && item.parentServiceId !== null);
        this.rebuildServiceOptions();
      },
    });
  }

  private rebuildServiceOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.serviceOptions = this.servicesCache.map((o) => ({
      label: isArabic ? (o.nameAr ?? '') : ((o as any).nameEn ?? (o as any).name ?? ''),
      value: o.id,
    }));

    // (اختياري) لو PrimeNG بيكاش الـ selected label
    const current = this.filterModel.fkServiceId;
    this.filterModel.fkServiceId = null as any;
    queueMicrotask(() => (this.filterModel.fkServiceId = current));
  }

  onServiceChange(event: any) {
    this.selectedServiceId = event.value;
    this.filterModel.fkServiceId = this.selectedServiceId ?? null;
  }

  override loadList() {
    return this.service.loadMyInboxPaginated(this.paginationParams, {
      ...this.appliedFilterModel!,
    });
  }

  override search() {
    this.appliedFilterModel = { ...this.filterModel };
    super.search();
  }

  override resetSearch(
    isStoredProcedure: boolean = false,
    filterModel?: ApplicationInboxRequestFilter
  ) {
    this.appliedFilterModel = filterModel
      ? { ...filterModel }
      : new ApplicationInboxRequestFilter();
    super.resetSearch(isStoredProcedure, filterModel);
  }

  override onPageChange(event: PaginatorState): void {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;

    const pagination = new PaginationParams();
    pagination.pageNumber = this.first / this.rows + 1; // Convert PrimeNG pagination
    pagination.pageSize = this.rows;

    this.service.loadMyInboxPaginated(pagination, this.appliedFilterModel).subscribe((response) => {
      this.list = response.list;
      this.paginationInfo = response.paginationInfo;
    });
  }

  protected override getBreadcrumbKeys() {
    // BaseListComponent will use this to build `items` / `home`
    return [{ labelKey: 'MY_ORDERS.BREADCRUMB_TITLE' }];
  }

  //#endregion

  //#region helpers (language / formatting)

  getCurrentLanguage() {
    return this.langService.getCurrentLanguage();
  }

  getLocalizedValue(model: any, enKey: keyof typeof model, arKey: keyof typeof model): string {
    return this.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? ((model[enKey] as string) ?? '')
      : ((model[arKey] as string) ?? '');
  }

  /**
   * You can later use this in template if you want status localized:
   * {{ getStatusName(order) }}
   */

  //#endregion

  protected override mapModelToExcelRow(model: ApplicantInboxRequest): { [key: string]: any } {
    return {
      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_NUMBER')]:
        model.applicationNumber ?? '',

      [this.translateService.instant('MY_ORDERS.TABLE.SHORT_NAME')]: model.shortName ?? '',

      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_DATE')]: model.creationDate ?? '',

      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_TYPE')]: this.getLocalizedValue(
        model,
        'serviceNameEn',
        'serviceNameAr'
      ),
      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_PROCESS')]: this.getLocalizedValue(
        model,
        'processNameEn',
        'processNameAr'
      ),
      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_STATUS')]: this.getLocalizedValue(
        model,
        'statusNameEn',
        'statusNameAr'
      ),
    };
  }

  loadStatusOptions() {
    const statusIds = [
      APPLICATION_STATUS_ENUM.Draft,
      APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements,
      APPLICATION_STATUS_ENUM.LicenseIssued,
      APPLICATION_STATUS_ENUM.UnderProcessing,
      APPLICATION_STATUS_ENUM.RequestClosedPaymentInvoiceExpired,
      APPLICATION_STATUS_ENUM.PendingInvoicePayment,
      APPLICATION_STATUS_ENUM.RequestRejected,
      APPLICATION_STATUS_ENUM.RequestCancelled,
    ];

    this.Splitedbycomma.getStatusOptions(statusIds).subscribe({
      next: (options) => {
        this.statusCache = options;
        this.rebuildStatusOptions();
      },
    });
  }

  private rebuildStatusOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.statusOptions = this.statusCache.map((o) => ({
      label: isArabic ? (o.nameAr ?? '') : (o.nameEn ?? ''),
      value: o.id,
    }));
  }

  loadProcessOptions() {
    this.enumService.getProcessOptions().subscribe({
      next: (list) => {
        this.processCache = list;
        this.rebuildProcessOptions();
      },
    });
  }

  private rebuildProcessOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.processOptions = this.processCache.map((item) => ({
      label: isArabic ? (item.nameAr ?? '') : (item.name ?? ''),
      value: item.id,
    }));
  }

  get langOptionLabel(): string {
    const lang = this.langService.getCurrentLanguage();
    return lang === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'nameEn';
  }

  /**
   * Get actions for a specific item based on its service type configuration
   */
  getActionsForItem(item: ApplicantInboxRequest): MenuItem[] {
    // Check cache first to avoid recreating actions on every hover
    const cachedActions = this.actionsCache.get(item);
    if (cachedActions) {
      return cachedActions;
    }

    const actions: MenuItem[] = [];

    // Add View Request action if service supports viewing
    if (
      ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canView') &&
      item.fkStatusId !== this.APPLICATION_STATUS_ENUM.Draft
    ) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.VIEW_REQUEST'),
        command: this.createViewCommand(item),
      });
    }

    // Add Continue action if service supports editing and status allows continuation
    if (
      ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canEdit') &&
      this.shouldShowContinueAction(item)
    ) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.CONTINUE'),
        command: this.createContinueCommand(item),
      });
    }

    // Add Edit action when status is LicenseIssued
    if (
      ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canEdit') &&
      this.shouldShowEditRequestAction(item)
    ) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.EDIT'),
        command: this.createEditCommand(item),
      });
    }

    // Add Download PDF action when status is LicenseIssued
    // if (
    //   ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canDownload') &&
    //   item.fkStatusId === this.APPLICATION_STATUS_ENUM.LicenseIssued
    // ) {
    //   actions.push({
    //     label: this.translateService.instant('MY_ORDERS.ACTIONS.DOWNLOAD_PDF'),
    //     command: this.createDownloadCommand(item),
    //   });
    // }

    // Add Visa Attestation action when status is LicenseIssued
    // if (
    //   ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canVisaAttestation') &&
    //   item.fkStatusId === this.APPLICATION_STATUS_ENUM.LicenseIssued
    // ) {
    //   actions.push({
    //     label: this.translateService.instant('MY_ORDERS.ACTIONS.VISA_ATTESTATION'),
    //     command: this.createVisaAttestationCommand(item),
    //   });
    // }

    // Add Duplicate action if service supports duplication
    if (
      ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canDuplicate') &&
      this.shouldShowCopyAction(item)
    ) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.DUPLICATE'),
        command: this.createDuplicateCommand(item),
      });
    }
    if (
      ServiceRouteHelper.hasCapability(item.fkServiceId!, 'canCancel') &&
      this.shouldShowCancelAction(item)
    ) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.CANCEL'),
        command: this.cancelCommand(item),
      });
    }

    if (this.showAttachSafetyAndCivilDefense(item)) {
      actions.push({
        label:
          item.fkStatusId == this.APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection
            ? this.translateService.instant('VISA.ATTACH_CIVIL_DEFENSE_REQUIREMENTS')
            : this.translateService.instant('VISA.ATTACH_REQUIRED_FILES'),
        command: () => this.openSafetyAndCivilDefenseRequirementsModal(item),
      });
    }
    if (this.shouldShowCreateVisaAction(item)) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.VISA_ATTESTATION'),
        command: this.goToVisaCreation(item),
      });
    }

    // If no actions are available, show a default message
    if (actions.length === 0) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.NOT_AVAILABLE'),
        disabled: true,
      });
    }
    // Add static "Update Speakers Data" menu item for all items
    // actions.push({
    //   label: 'تحديث بيانات المتحدثين <span class="speakers-badge">متبقي يومين</span>',
    //   escape: false,
    //   command: () => this.updateSpeakersData(item),
    // });
    // actions.push({
    //   label: 'ارفاق الملفات المطلوبة <span class="speakers-badge">متبقي يومين</span>',
    //   escape: false,
    //   command: () => this.UploadAttachment(item),
    // });

    // Cache the actions to avoid recreating them
    this.actionsCache.set(item, actions);

    return actions;
  }

  goToVisaCreation(item: ApplicantInboxRequest) {
    return () => {
      this.applicantService
        .guaranteeRelatedRequestCreation(item.requestNumber, APPLICATION_PROCESS_ENUM.VISA_REQUEST)
        .subscribe({
          next: (response) => {
            if (response.data) {
              this.router.navigate([`visa/${item.fkServiceId}/${item.requestNumber}`]);
            } else {
              this.openAlertModal(`COMMON.${response.message}_MODIFICATION`);
            }
            return;
          },
          error: (err) => this.openAlertModal(`COMMON.${err.error.error.messageKey}_MODIFICATION`),
        });
    };
  }

  /**
   * Determine if continue action should be shown based on item status
   */
  private shouldShowContinueAction(item: ApplicantInboxRequest): boolean {
    // Show continue action only if status is LicenseIssued
    return (
      item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements ||
      item.fkStatusId === this.APPLICATION_STATUS_ENUM.Draft
    );
  }

  shouldShowEditRequestAction(item: ApplicantInboxRequest): boolean {
    return (
      (item.fkStatusId === this.APPLICATION_STATUS_ENUM.LicenseIssued ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.AwaitingForPreviewCivilDefens) &&
      this.isDueDateNotEndedYet(item.dueDateGregorian, item.fkServiceId)
    );
  }

  private isDueDateNotEndedYet(dueDateGregorian: string | null, fkServiceId: number | null): boolean {
    if (!dueDateGregorian) return fkServiceId === SERVICE_TYPE_ENUM.CONSUMPTIVE;

    const dueDate = new Date(dueDateGregorian);
    if (Number.isNaN(dueDate.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate >= today;
  }

  private shouldShowCancelAction(item: ApplicantInboxRequest): boolean {
    // Show continue action only if status is LicenseIssued
    return (
      (item.fkStatusId === this.APPLICATION_STATUS_ENUM.LicenseIssued ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.AwaitingForPreviewCivilDefens) &&
      this.isDueDateNotEndedYet(item.dueDateGregorian, item.fkServiceId)
    );
  }

  private shouldShowCopyAction(item: ApplicantInboxRequest): boolean {
    // Drafts and rejected requests cannot be copied
    return (
      item.processId === REQUEST_PROCESS_TYPE_ENUM.NEW &&
      item.fkStatusId !== this.APPLICATION_STATUS_ENUM.Draft &&
      item.fkStatusId !== this.APPLICATION_STATUS_ENUM.RequestRejected
    );
  }

  private shouldShowCreateVisaAction(item: ApplicantInboxRequest): boolean {
    // Visas are needed before the event starts, so temporary-location commercial exhibitions get
    // the action right after payment instead of waiting for the civil defense files approval
    return (
      (item.fkServiceId === SERVICE_TYPE_ENUM.COMMERCIAL ||
        item.fkServiceId === SERVICE_TYPE_ENUM.CONFERENCE ||
        item.fkServiceId === SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL ||
        item.fkServiceId === SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE ||
        item.fkServiceId === SERVICE_TYPE_ENUM.SEMINAR ||
        item.fkServiceId === SERVICE_TYPE_ENUM.FORUM) &&
      (item.fkStatusId === this.APPLICATION_STATUS_ENUM.LicenseIssued ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
        item.fkStatusId === this.APPLICATION_STATUS_ENUM.AwaitingForPreviewCivilDefens)
    );
  }
  /**
   * Create view command function
   */
  private createViewCommand(item: ApplicantInboxRequest) {
    try {
      return () => {
        this.viewRequest(item);
      };
    } catch {
      return () => {
        // console.log('error0000000000');
        // alert('ddddddddddddd');
      };
    }
  }

  /**
   * Create continue command function
   */
  private createContinueCommand(item: ApplicantInboxRequest) {
    return () => {
      this.continueRequest(item);
    };
  }

  /**
   * Create edit command function
   */
  private createEditCommand(item: ApplicantInboxRequest) {
    return () => {
      this.applicantService
        .guaranteeRelatedRequestCreation(
          item.requestNumber,
          APPLICATION_PROCESS_ENUM.MODIFICATION_REQUEST
        )
        .subscribe({
          next: (response) => {
            if (response.data) {
              this.editRequest(item);
            } else {
              this.openAlertModal(`COMMON.${response.message}_MODIFICATION`);
            }
            return;
          },
          error: (err) => this.openAlertModal(`COMMON.${err.error.error.messageKey}_MODIFICATION`),
        });
    };
  }

  /**
   * Create download command function
   */
  private createDownloadCommand(item: ApplicantInboxRequest) {
    return () => {
      this.downloadRequest(item);
    };
  }

  /**
   * Create visa attestation command function
   */
  private createVisaAttestationCommand(item: ApplicantInboxRequest) {
    return () => {
      this.visaAttestationRequest(item);
    };
  }

  /**
   * Create duplicate command function
   */
  private createDuplicateCommand(item: ApplicantInboxRequest) {
    return () => {
      this.duplicateRequest(item);
    };
  }

  private cancelCommand(item: ApplicantInboxRequest) {
    return () => {
      this.applicantService
        .guaranteeRelatedRequestCreation(
          item.requestNumber,
          APPLICATION_PROCESS_ENUM.CANCELLATION_REQUEST
        )
        .subscribe({
          next: (response) => {
            if (response.data) {
              this.cancelRequest(item);
            } else {
              this.openAlertModal(`COMMON.${response.message}_CANCELLATION`);
            }
            return;
          },
          error: (err) => this.openAlertModal(`COMMON.${err.error.error.messageKey}_CANCELLATION`),
        });
    };
  }

  /**
   * Handle split button click (main button)
   */
  onSplitButtonClick(event: any, item: ApplicantInboxRequest): void {
    // Default action is view request
    this.viewRequest(item);
  }

  /**
   * Continue with an existing request
   */
  continueRequest(item: ApplicantInboxRequest): void {
    this.openRequest(item);
  }

  /**
   * Edit an existing request when status is LicenseIssued
   */
  editRequest(item: ApplicantInboxRequest): void {
    if (!item.requestNumber) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translateService.instant('COMMON.ERROR'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.REQUEST_NUMBER_MISSING'),
      });
      return;
    }

    this.openRequest(item, true);

    // const editRoute = ServiceRouteHelper.getEditRoute(item.fkServiceId!);
    // if (!editRoute) {
    //   this.toastService?.messageService.add({
    //     severity: 'info',
    //     summary: this.translateService.instant('COMMON.INFO'),
    //     detail: this.translateService.instant('MY_ORDERS.MESSAGES.EDIT_NOT_AVAILABLE'),
    //   });
    //   return;
    // }

    // // Replace {requestNumber} placeholder with actual request number
    // const finalRoute = editRoute.replace('{requestNumber}', item.requestNumber);
    // this.router.navigate([`/${finalRoute}`]);
  }

  /**
   * Download PDF for an existing request when status is LicenseIssued
   */
  downloadRequest(item: ApplicantInboxRequest): void {
    if (!item.requestNumber) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translateService.instant('COMMON.ERROR'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.REQUEST_NUMBER_MISSING'),
      });
      return;
    }

    const downloadRoute = ServiceRouteHelper.getDownloadRoute(item.fkServiceId!);
    if (!downloadRoute) {
      this.toastService?.messageService.add({
        severity: 'info',
        summary: this.translateService.instant('COMMON.INFO'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.DOWNLOAD_NOT_AVAILABLE'),
      });
      return;
    }

    this.router.navigate([`/${downloadRoute}/${item.requestNumber}`]);
  }

  /**
   * Visa attestation for an existing request when status is LicenseIssued
   */
  visaAttestationRequest(item: ApplicantInboxRequest): void {
    if (!item.requestNumber) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translateService.instant('COMMON.ERROR'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.REQUEST_NUMBER_MISSING'),
      });
      return;
    }

    const visaAttestationRoute = ServiceRouteHelper.getVisaAttestationRoute(item.fkServiceId!);
    if (!visaAttestationRoute) {
      this.toastService?.messageService.add({
        severity: 'info',
        summary: this.translateService.instant('COMMON.INFO'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.VISA_ATTESTATION_NOT_AVAILABLE'),
      });
      return;
    }

    this.router.navigate([`/${visaAttestationRoute}/${item.requestNumber}`]);
  }

  /**
   * Duplicate an existing request - uses configuration to determine route
   */
  duplicateRequest(item: ApplicantInboxRequest): void {
    if (!item.requestNumber) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translateService.instant('COMMON.ERROR'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.REQUEST_NUMBER_MISSING'),
      });
      return;
    }

    const duplicateRoute = ServiceRouteHelper.getDuplicateRoute(item.fkServiceId!);

    if (!duplicateRoute) {
      this.toastService?.messageService.add({
        severity: 'info',
        summary: this.translateService.instant('COMMON.INFO'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.DUPLICATE_NOT_AVAILABLE'),
      });
      return;
    }

    // Handle different route patterns
    if (duplicateRoute.includes('informative/copy') || duplicateRoute.includes('commercial/copy')) {
      // Informative copy route needs step parameter
      this.router.navigate([`/${duplicateRoute}`, item.requestNumber, 'step', '1']);
    } else {
      // Standard clone route
      this.router.navigate([`/${duplicateRoute}`, item.requestNumber]);
    }
  }

  cancelRequest(item: ApplicantInboxRequest): void {
    this.openRequest(item, false, true);
  }

  override exportExcel(
    fileName: string = 'MyPresenceProofInquiry.xlsx',
    _isIncomingPermissions: boolean = false
  ): void {
    const allDataParams = {
      ...this.paginationParams,
      pageNumber: 1,
      pageSize: CustomValidators.defaultLengths.INT_MAX,
    };

    this.service
      .loadMyInboxPaginated(allDataParams, {
        ...this.appliedFilterModel!,
      })
      .subscribe({
        next: (response) => {
          const fullList = response.list || [];
          if (fullList.length === 0) {
            this.alertsService.showErrorMessage({ messages: ['COMMON.NO_DATA_TO_EXPORT'] });
            return;
          }

          const isRTL = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;
          const transformedData = fullList.map((item) => this.mapModelToExcelRow(item));
          const ws = XLSX.utils.json_to_sheet(transformedData);
          const wb: XLSX.WorkBook = XLSX.utils.book_new();
          wb.Workbook = { Views: [{ RTL: isRTL }] };
          XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
          XLSX.writeFile(wb, fileName);
        },
        error: (_) => {
          this.alertsService.showErrorMessage({ messages: ['COMMON.ERROR'] });
        },
      });
  }

  getStatusStyle(statusId: number) {
    // BLUE group → "Under Processing"
    if (this.underProcessingStatuses.includes(statusId)) {
      return { badge: 'badge-blue', dot: 'dot-blue' };
    }

    switch (statusId) {
      case this.APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements:
        return { badge: 'badge-orange', dot: 'dot-orange' };

      case this.APPLICATION_STATUS_ENUM.PendingInvoicePayment:
        return { badge: 'badge-orange', dot: 'dot-orange' };

      case this.APPLICATION_STATUS_ENUM.LicenseIssued:
        return { badge: 'badge-green', dot: 'dot-green' };

      case this.APPLICATION_STATUS_ENUM.RequestClosedPaymentInvoiceExpired:
        // return { badge: 'badge-purple', dot: 'dot-purple' };
        return { badge: 'badge-gray', dot: 'dot-gray' };

      case this.APPLICATION_STATUS_ENUM.RequestRejected:
        return { badge: 'badge-red', dot: 'dot-red' };

      case this.APPLICATION_STATUS_ENUM.Draft:
      default:
        return { badge: 'badge-gray', dot: 'dot-gray' };
    }
  }

  /**
   * View request preview based on service type configuration
   */
  viewRequest(item: ApplicantInboxRequest): void {
    if (!item.requestNumber) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translateService.instant('COMMON.ERROR'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.REQUEST_NUMBER_MISSING'),
      });
      return;
    }

    const previewRoute = ServiceRouteHelper.getPreviewRoute(item.fkServiceId!);

    if (!previewRoute) {
      this.toastService?.messageService.add({
        severity: 'info',
        summary: this.translateService.instant('COMMON.INFO'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.PREVIEW_NOT_AVAILABLE'),
      });
      return;
    }

    // this.router.navigate([`${previewRoute}/${item.requestNumber}`]);
    this.nav.navigate(item, false, false, true);
  }
  /**
   * Route to preview page based on service type configuration
   */
  routeToPreview(item: ApplicantInboxRequest, requestNumber: string): void {
    const previewRoute = ServiceRouteHelper.getPreviewRoute(item.fkServiceId!);

    if (!previewRoute) {
      this.toastService?.messageService.add({
        severity: 'info',
        summary: this.translateService.instant('COMMON.INFO'),
        detail: this.translateService.instant('MY_ORDERS.MESSAGES.PREVIEW_NOT_AVAILABLE'),
      });
      return;
    }

    this.router.navigate([`${previewRoute}/${requestNumber}`]);
  }

  routeToPreviewWorkshop(inbox: any, requestNumber: string) {
    this.routeToPreview(inbox, requestNumber);
  }
  openRequest(request: any, isCreateModification: boolean = false, isCreateCancellation = false) {
    this.nav.navigate(request, isCreateModification, isCreateCancellation);
  }

  openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: messageKey,
      },
    });
  }

  updateSpeakersData(item: ApplicantInboxRequest): void {
    this.dialog.open(UpdateSpeakersInfoModalComponent, {
      ...this.dialogSize,
      data: item,
    });
  }
  UploadAttachment(item: ApplicantInboxRequest): void {
    this.dialog.open(UploadAttatchmentModalComponent, {
      ...this.dialogSize,
      data: item,
    });
  }

  //#region   Open the safety and civil defense requirements modal

  openSafetyAndCivilDefenseRequirementsModal(data: ApplicantInboxRequest): void {
    const dialogRef = this.dialog.open(SafetyAndCivilDefenseRequirementsModalComponent, {
      ...this.dialogSize,
      data: data,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.resetSearch();
      }
    });
  }
  showAttachSafetyAndCivilDefense(item: ApplicantInboxRequest) {
    return (
      item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
      item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements
    );
  }
  //#endregion

  //#region clear halls from local storage
  clearLocalStorage() {
    this.localStorageService.remove(LOCALSTORAGE_ENUM.HALLS);
  }
  //#endregion
}
