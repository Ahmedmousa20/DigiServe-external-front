import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { Component, ViewChild, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { SafetyAndCivilDefenseRequirementsModalComponent } from '@features/pages/orders/safety-and-civil-defense-requirements-modal/safety-and-civil-defense-requirements-modal.component';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { SelectModule } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { SplitButton } from 'primeng/splitbutton';
import { AuditHistoryTabComponent } from '@features/pages/meeting/shared-meeting-component/audit-history-tab/audit-history-tab.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { EventManagerComponent } from '@shared/components/managers';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SupportingMaterialsEventComponent } from '@features/pages/exhibition/order-data-shared/supporting-materials-event/supporting-materials-event.component';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { AlertService } from '@core/services/shared/alert.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RegionService } from '@core/services/lookups/region.service';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { Lookup } from '@shared/models/features/workshop/workshop-details';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { EventManagerInformativePreviewComponent } from '@shared/components/managers/event-manager_informative_preview/event-manager.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '@features/pages/meeting/shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { DecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { AttachmentMultiFilePreviewComponent } from '@shared/components/shared-components/attachment-multi-file-preview/attachment-multi-file-preview.component';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';
import { AttendanceAccordionComponent } from '../../shared-exhibtion-component/attendacne-accordion/attendance-accordion.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { HostVenueAccordionComponent } from '../../shared-exhibtion-component/host-venue-accordion/host-venue-accordion.component';
import { OwnerAccordionComponent } from '../../shared-exhibtion-component/owner-accordion/owner-accordion.component';
import { SupportAttatchmentAccordionComponent } from '../../shared-exhibtion-component/support-attatchment-accordion/support-attatchment-accordion.component';
import { TypeAndAddressAccordionComponent } from '../../shared-exhibtion-component/type-and-address-accordion/type-and-address-accordion.component';
import { ConsumptivePreviewTitleComponent } from './consumptive-preview-sections/consumptive-preview-title/consumptive-preview-title.component';
import { ConsumptivePreviewAttendanceComponent } from './consumptive-preview-sections/consumptive-preview-attendance/consumptive-preview-attendance.component';
import { ConsumptivePreviewDateComponent } from './consumptive-preview-sections/consumptive-preview-date/consumptive-preview-date.component';
import { CommercialPreviewPlaceComponent } from '../../commercial/commercial-preview/commercial-preview-sections/commercial-preview-place/commercial-preview-place.component';
import { ConsumptivePreviewParticipantsDataComponent } from './consumptive-preview-sections/consumptive-preview-participants-data/consumptive-preview-participants-data.component';
import { ActionButtonsConfig, ActionButtonsComponent } from '@shared/components/action-buttons';
import { Subject, takeUntil } from 'rxjs';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { PreviewCivilDefenseComponent } from '../../shared/preview-civil-defense/preview-civil-defense.component';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-cosumptive-request-details',
  imports: [
    CalendarDisplayTabComponent,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    Textarea,
    TabsModule,
    DecisionLogTabComponent,
    RequestInfoComponent,
    SupportAttatchmentAccordionComponent,
    SplitButton,
    OwnerAccordionComponent,
    TypeAndAddressAccordionComponent,
    AttendanceAccordionComponent,
    HostVenueAccordionComponent,
    PillPaymentTabComponent,
    RequestsModificationAndRelatedRequestsTabComponent,
    TranslatePipe,
    ConsumptivePreviewTitleComponent,
    ConsumptivePreviewAttendanceComponent,
    ConsumptivePreviewDateComponent,
    EventManagerComponent,
    EventManagerInformativePreviewComponent,
    CommercialPreviewPlaceComponent,
    ConsumptivePreviewParticipantsDataComponent,
    AttachmentMultiFilePreviewComponent,
    DecisionAndAgreementComponent,
    ActionButtonsComponent,
    PreviewCivilDefenseComponent,
    CommonModule,
  ],
  templateUrl: './consumptive-preview.component.html',
  styleUrl: './consumptive-preview.component.scss',
})
export class ConsumptivePreviewComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  //#region injects
  dialog = inject(MatDialog);
  service = inject(ConsumptiveService);
  alertService = inject(AlertService);
  activatedRoute = inject(ActivatedRoute);
  lookupService = inject(RegionService);
  translateService = inject(TranslateService);
  private destroy$ = new Subject<void>();
  paymentService = inject(SystemSettingsService);

  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  consumptiveData: ConsumptivePreview | undefined;
  attendance: any[] = [];
  regions: Lookup[] = [];
  userProfile: any;
  serviceFees: number = 0;
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  //#endregion
  /**
   * The calendar tab is offered whatever the status of the request, but the
   * event can only be put on the portal calendar, or taken off it, in one of
   * the statuses listed in CALENDAR_EDITABLE_STATUSES (license issued, or
   * paid and in a civil defense status); any other status gets the
   * tab read-only.
   */
  @ViewChild(CalendarDisplayTabComponent) calendarTab?: CalendarDisplayTabComponent;

  /**
   * Whether the request has a calendar submission. It starts out as what the
   * preview was loaded with and is then kept in step with the tab, so the
   * page-level buttons swap over without reloading the request.
   */
  calendarRequestState: boolean | null = null;

  get hasCalendarRequest(): boolean {
    return (
      this.calendarRequestState ??
      !!(this.consumptiveData?.hasCalenderRequest || this.consumptiveData?.calenderDocs?.length)
    );
  }

  /** "طلب إظهار الفعالية على التقويم", offered while nothing is stored yet */
  get calendarPrimaryActionLabel(): string {
    return this.canEditCalendar && this.tabValue === '4' && !this.hasCalendarRequest
      ? 'CALENDAR_DISPLAY.REQUEST_SHOW_ON_CALENDAR'
      : '';
  }

  /** "إزالة الفعالية من التقويم", offered once a submission is stored */
  get calendarDangerActionLabel(): string {
    return this.canEditCalendar && this.tabValue === '4' && this.hasCalendarRequest
      ? 'CALENDAR_DISPLAY.REMOVE_FROM_CALENDAR'
      : '';
  }

  /** Adding or removing the event is only allowed in CALENDAR_EDITABLE_STATUSES */
  get canEditCalendar(): boolean {
    return isCalendarEditableStatus(this.consumptiveData?.applicationInbox?.fkStatusId);
  }

  ngOnInit() {
    this.consumptiveData = this.activatedRoute.snapshot.data['data'];
    console.log(this.consumptiveData);

    this.initBreadcrumb();
    this.translateService.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.initBreadcrumb();
    });

    this.userProfile = this.consumptiveData?.creationUser;

    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.consumptiveData?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.consumptiveData?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.consumptiveData?.applicationInbox?.applicationNumber,
        fkStatusId: this.consumptiveData?.applicationInbox?.fkStatusId || undefined,
        dueDateGregorian:
          this.consumptiveData?.dueDateGregorian ??
          this.consumptiveData?.applicationInbox?.dueDateGregorian,
        isEventHeldOnSeparateDays: this.consumptiveData?.isEventHeldOnSeparateDays,
        processId: this.consumptiveData?.applicationInbox?.processId || undefined
      },
      customActions: this.buildCivilDefenseActions(),
    };

    this.getPaymentFeesOfService();
  }

  /**
   * The attach-requirements modal lives in the features layer, so the details page owns this
   * action - the shared action-buttons component must not import from @features.
   */
  private buildCivilDefenseActions(): MenuItem[] {
    const statusId = this.consumptiveData?.applicationInbox?.fkStatusId;
    const canAttach =
      statusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
      statusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements;

    if (!canAttach) return [];

    return [
      {
        label:
          statusId === APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection
            ? this.translateService.instant('VISA.ATTACH_CIVIL_DEFENSE_REQUIREMENTS')
            : this.translateService.instant('VISA.ATTACH_REQUIRED_FILES'),
        command: () => this.openSafetyAndCivilDefenseRequirementsModal(),
      },
    ];
  }

  private openSafetyAndCivilDefenseRequirementsModal(): void {
    const dialogRef = this.dialog.open(SafetyAndCivilDefenseRequirementsModalComponent, {
      ...this.dialogSize,
      data: {
        requestNumber: this.consumptiveData?.applicationInbox?.requestNumber,
        fkServiceId: this.consumptiveData?.applicationInbox?.fkServiceId,
        fkStatusId: this.consumptiveData?.applicationInbox?.fkStatusId,
        civilDefenseDocId: this.consumptiveData?.civilDefenseDocId,
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      // Status and attachments change server-side; reload so the page reflects them.
      if (result) window.location.reload();
    });
  }

  private initBreadcrumb() {
    this.items = [
      { label: this.translateService.instant('REQUEST_DEATAILS.REQUEST_DETAILS_TITLE') },
    ];
    this.home = {
      icon: 'pi pi-home',
      routerLink: '/',
      label: this.translateService.instant('COMMON.HOME'),
    };
  }

  get serviceAttachments(): ServiceAttachment[] {
    return this.consumptiveData?.serviceAttachments ?? [];
  }
  //#endregion
  get requestInfo(): requestInfo {
    return {
      applicationNumber: this.consumptiveData?.applicationInbox?.applicationNumber ?? '—',
      requestNumber: this.consumptiveData?.applicationInbox?.requestNumber,
      serviceNameAr: this.consumptiveData?.applicationInbox.serviceNameAr ?? '—',
      serviceNameEn: this.consumptiveData?.applicationInbox.serviceNameEn ?? '—',
      userFullNameAr: this.consumptiveData?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.consumptiveData?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.consumptiveData?.statusNameAr ?? '—',
      statusNameEn: this.consumptiveData?.statusNameEn ?? '—',
      inboxCreationDate: this.consumptiveData?.applicationInbox.creationDate ?? '—',
      employeeNameAr: this.consumptiveData?.applicationInbox.employeeNameAr ?? '_',
      employeeNameEn: this.consumptiveData?.applicationInbox.employeeNameEn ?? '_',
      fkStatusId: this.consumptiveData?.applicationInbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.COMSUMER_MONTH,
      licenseDocId: this.consumptiveData?.applicationInbox.licenseDocId,
      licenseDocIdEn: this.consumptiveData?.applicationInbox.licenseDocIdEn,
      entityAr: this.consumptiveData?.applicationInbox?.entityAr,
      entityEn: this.consumptiveData?.applicationInbox?.entityEn,
      serviceId: this.consumptiveData?.applicationInbox?.fkServiceId ?? 0,
      islocal: false,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.consumptiveData?.applicationInbox?.processId ?? 0,
      customFees: this.consumptiveData?.isEventHeldOnSeparateDays
        ? this.totalPayment
        : this.totalPaymentOneRange,
    };
  }

  onActionPerformed(event: { action: string; item?: any }): void {
    debugger;
    // Handle custom workshop-specific actions
    switch (event.action) {
      case 'visa-attestation':
        this.handleVisaAttestation();
        break;
      case 'self-assessment':
        this.handleSelfAssessment();
        break;
      case 'download':
        this.handleDownload();
        break;
      // Other actions are handled automatically by the shared component
    }
  }

  /**
   * Handle visa attestation action
   */
  private handleVisaAttestation(): void {
    // Implement visa attestation logic
  }

  /**
   * Handle self assessment action
   */
  private handleSelfAssessment(): void {
    // Implement self assessment logic
  }

  /**
   * Handle download action (includes PDF functionality)
   */
  private handleDownload(): void {
    // Implement download/PDF logic
  }

  //#region fees calc

  getPaymentFeesOfService(): void {
    if (!this.consumptiveData?.applicationInbox?.fkServiceId) return;
    this.paymentService
      .getServicePriceByServiceId(this.consumptiveData?.applicationInbox?.fkServiceId, false)
      .subscribe({
        next: (servicePrice) => {
          this.serviceFees = servicePrice.new;
        },
        error: (error) => {
          console.error('Error loading service price', error);
        },
      });
  }

  // TOTAL DAYS OF ALL CONSUMPTIVE DATES WHICH SELECTED
  get totalDaysOfConsumptiveDatesSelected(): number {
    return this.consumptiveData?.consumptiveDates?.reduce((acc: any, item: any) => {
      const start = new Date(item.issueDateGregorian);
      const end = new Date(item.dueDateGregorian);
      const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return acc + diff;
    }, 0);
  }

  get totalPayment(): number {
    const days = this.totalDaysOfConsumptiveDatesSelected;
    const pricePerWeek = Number(this.serviceFees);
    if (!days || days <= 0) return 0;
    const weeks = Math.ceil(days / 7);
    return weeks * pricePerWeek;
  }

  get totalPaymentOneRange(): number {
    const days = this.totalSelectedDaysOneRange;
    const pricePerWeek = Number(this.serviceFees);
    if (!days || days <= 0) return 0;
    const weeks = Math.ceil(days / 7);
    return weeks * pricePerWeek;
  }
  get totalSelectedDaysOneRange(): number {
    if (this.consumptiveData?.isEventHeldOnSeparateDays) return 0;
    const start = this.consumptiveData?.issueDateGregorian;
    const end = this.consumptiveData?.dueDateGregorian;
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diff = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return diff;
  }
  //#endregion
}
