import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { Component, ViewChild, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { AccompanyingCommercialService } from '@core/services/features/summit/accompanying-commercial.service';
import { RegionService } from '@core/services/lookups/region.service';
import { AlertService } from '@core/services/shared/alert.service';
import { formatDateToISO } from '@core/utils/general-helper';
import { CommercialPreviewAttendanceComponent } from '@features/pages/exhibition/commercial/commercial-preview/commercial-preview-sections/commercial-preview-attendance/commercial-preview-attendance.component';
import { EditEventDateComponent } from '@features/pages/exhibition/informative/informative-preview/modals/edit-event-date/edit-event-date.component';
import { EditLocationModalComponent } from '@features/pages/exhibition/informative/informative-preview/modals/edit-location-modal/edit-location-modal.component';
import { SupportingMaterialsEventComponent } from '@features/pages/exhibition/order-data-shared/supporting-materials-event/supporting-materials-event.component';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
import { AuditHistoryTabComponent } from '@features/pages/meeting/shared-meeting-component/audit-history-tab/audit-history-tab.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { EditNameModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '@features/pages/meeting/shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { buildCivilDefenseAttachActions } from '@features/pages/orders/safety-and-civil-defense-requirements-modal/civil-defense-attach-action';
import { EventManagerInformativePreviewComponent } from '@shared/components/managers/event-manager_informative_preview/event-manager.component';
import { AttachmentMultiFilePreviewComponent } from '@shared/components/shared-components/attachment-multi-file-preview/attachment-multi-file-preview.component';
import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
import { Lookup } from '@shared/models/features/workshop/workshop-details';
import { AccordionModule } from 'primeng/accordion';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { Textarea } from 'primeng/textarea';
import { SummitDecisionTitleComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-decision-title/summit-decision-title.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { CommercialPreviewPlaceComponent } from '@features/pages/exhibition/commercial/commercial-preview/commercial-preview-sections/commercial-preview-place/commercial-preview-place.component';
import { SummitDataAndParticipantComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-data-and-participant/summit-data-and-participant.component';
import { SpeakersDataComponent } from '@features/pages/summit/summit-preview-shared-sections/speakers-data/speakers-data.component';
import { DecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { PreviewCivilDefenseComponent } from '@features/pages/exhibition/shared/preview-civil-defense/preview-civil-defense.component';
import { SafetyAndCivilDefenseRequirementsModalComponent } from '@features/pages/orders/safety-and-civil-defense-requirements-modal/safety-and-civil-defense-requirements-modal.component';
import { Subject, takeUntil } from 'rxjs';
import { SummitPreviewPlaceComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-preview-place/summit-preview-place.component';
import { AccompanyingConsumptiveService } from '@core/services/features/summit/accompanying-consumptive.service';
import { AccompanyingConsumptiveDecisionTitleComponent } from '../../preview-sections/accompanying-decision-title/accompanying-consumptive-decision-title.component';

@Component({
  selector: 'app-accompanying-commercial-details',
  imports: [
    CalendarDisplayTabComponent,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    TabsModule,
    DecisionAndAgreementComponent,
    PreviewCivilDefenseComponent,
    DecisionLogTabComponent,
    PillPaymentTabComponent,
    RequestsModificationAndRelatedRequestsTabComponent,
    RequestInfoComponent,
    CommercialPreviewAttendanceComponent,
    EventManagerInformativePreviewComponent,
    TranslatePipe,
    AttachmentMultiFilePreviewComponent,
    ActionButtonsComponent,
    DateComponent,
    SummitDataAndParticipantComponent,
    SpeakersDataComponent,
    SummitPreviewPlaceComponent,
    AccompanyingConsumptiveDecisionTitleComponent,
  ],
  templateUrl: './accompanying-consumptive-details.component.html',
  styleUrl: './accompanying-consumptive-details.component.scss',
})
export class AccompanyingConsumptiveDetailsComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  //#region injects
  dialog = inject(MatDialog);
  service = inject(AccompanyingConsumptiveService);
  alertService = inject(AlertService);
  activatedRoute = inject(ActivatedRoute);
  lookupService = inject(RegionService);
  translateService = inject(TranslateService);
  private destroy$ = new Subject<void>();

  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  accompanyingConsumptive: SummitPreview | undefined;
  attendance: any[] = [];
  regions: Lookup[] = [];
  userProfile: any;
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
      !!(this.accompanyingConsumptive?.hasCalenderRequest || this.accompanyingConsumptive?.calenderDocs?.length)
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
    return isCalendarEditableStatus(this.accompanyingConsumptive?.applicationInbox?.fkStatusId);
  }

  ngOnInit() {
    this.accompanyingConsumptive = this.activatedRoute.snapshot.data['data'];
    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.accompanyingConsumptive?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.accompanyingConsumptive?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.accompanyingConsumptive?.applicationInbox?.applicationNumber,
        fkStatusId: this.accompanyingConsumptive?.applicationInbox?.fkStatusId || undefined,
      },
    };
    console.log(this.accompanyingConsumptive);
    this.initBreadcrumb();
    this.translateService.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.initBreadcrumb();
    });
    this.userProfile = this.accompanyingConsumptive?.creationUser;

    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.accompanyingConsumptive?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.accompanyingConsumptive?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.accompanyingConsumptive?.applicationInbox?.applicationNumber,
        fkStatusId: this.accompanyingConsumptive?.applicationInbox?.fkStatusId || undefined,
        dueDateGregorian:
          this.accompanyingConsumptive?.dueDateGregorian ??
          this.accompanyingConsumptive?.applicationInbox?.dueDateGregorian,
      },
      customActions: buildCivilDefenseAttachActions(this.dialog, this.translateService, {
        requestNumber: this.accompanyingConsumptive?.applicationInbox?.requestNumber,
        fkServiceId: this.accompanyingConsumptive?.applicationInbox?.fkServiceId,
        fkStatusId: this.accompanyingConsumptive?.applicationInbox?.fkStatusId,
        civilDefenseDocId: this.accompanyingConsumptive?.civilDefenseDocId,
      }),
    };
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
  openEditDateModal(): void {
    const dialogRef = this.dialog.open(EditEventDateComponent as any, {
      ...this.dialogSize,
      data: this.accompanyingConsumptive,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onDateUpdated(
        result?.timeTo,
        result?.timeFrom,
        result?.issueDateGregorian,
        result?.issueDateHijri,
        result?.dueDateGregorian,
        result?.dueDateHijri
      );
    });
  }
  openEditNameModal(): void {
    const nameAr = this.accompanyingConsumptive?.nameAr ?? '';
    const nameEn = this.accompanyingConsumptive?.nameEn ?? '';
    const shortName = this.accompanyingConsumptive?.shortName ?? '';
    const dialogRef = this.dialog.open(EditNameModalComponent as any, {
      ...this.dialogSize,
      data: { nameAr, nameEn, shortName },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onEventNameUpdated(result?.nameAr, result?.nameEn, result?.shortName);
    });
  }

  openEditLocationModal(): void {
    const regions = this.regions;

    const dialogRef = this.dialog.open(EditLocationModalComponent as any, {
      ...this.dialogSize,
      data: {
        serviceData: this.accompanyingConsumptive,
        regions: this.regions,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onLocationUpdated(result);
    });
  }

  onEventNameUpdated(nameAr: string, nameEn: string, shortName: string) {
    if (this.accompanyingConsumptive) {
      this.accompanyingConsumptive.nameAr = nameAr;
      this.accompanyingConsumptive.nameEn = nameEn;
      this.accompanyingConsumptive.shortName = shortName;
      this.saveConsumptive();
    }
  }

  onDateUpdated(
    timeTo: string,
    timeFrom: string,
    issueDateGregorian: Date,
    issueDateHijri: string,
    dueDateGregorian: Date,
    dueDateHijri: string
  ) {
    debugger;
    if (this.accompanyingConsumptive) {
      this.accompanyingConsumptive.timeTo = timeTo;
      this.accompanyingConsumptive.timeFrom = timeFrom;
      this.accompanyingConsumptive.issueDateGregorian = formatDateToISO(issueDateGregorian);
      this.accompanyingConsumptive.issueDateHijri = issueDateHijri;
      this.accompanyingConsumptive.dueDateGregorian = formatDateToISO(dueDateGregorian);
      this.accompanyingConsumptive.dueDateHijri = dueDateHijri;
      this.saveConsumptive();
    }
  }

  onLocationUpdated(data: any) {
    if (this.accompanyingConsumptive) {
      this.accompanyingConsumptive = data?.data;
      this.saveConsumptive();
    }
  }

  get serviceAttachments(): ServiceAttachment[] {
    return this.accompanyingConsumptive?.serviceAttachments ?? [];
  }

  //#region private methods
  private saveConsumptive() {
    this.service.updateAccompanyingConsumptiveInternal(this.accompanyingConsumptive!).subscribe({
      next: (res) => {
        this.afterSave();
      },
    });
  }

  private afterSave() {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  //#endregion

  get requestInfo(): requestInfo {
    return {
      applicationNumber: this.accompanyingConsumptive?.applicationInbox?.applicationNumber ?? '—',
      requestNumber: this.accompanyingConsumptive?.applicationInbox?.requestNumber,
      serviceNameAr: this.accompanyingConsumptive?.applicationInbox.serviceNameAr ?? '—',
      serviceNameEn: this.accompanyingConsumptive?.applicationInbox.serviceNameEn ?? '—',
      userFullNameAr: this.accompanyingConsumptive?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.accompanyingConsumptive?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.accompanyingConsumptive?.statusNameAr ?? '—',
      statusNameEn: this.accompanyingConsumptive?.statusNameEn ?? '—',
      inboxCreationDate: this.accompanyingConsumptive?.applicationInbox.creationDate ?? '—',
      employeeNameAr: this.accompanyingConsumptive?.applicationInbox.employeeNameAr ?? '_',
      employeeNameEn: this.accompanyingConsumptive?.applicationInbox.employeeNameEn ?? '_',
      fkStatusId: this.accompanyingConsumptive?.applicationInbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.COMSUMER_MONTH,
      licenseDocId: this.accompanyingConsumptive?.applicationInbox.licenseDocId,
      licenseDocIdEn: this.accompanyingConsumptive?.applicationInbox.licenseDocIdEn,
      entityAr: this.accompanyingConsumptive?.applicationInbox?.entityAr,
      entityEn: this.accompanyingConsumptive?.applicationInbox?.entityEn,
      serviceId: this.accompanyingConsumptive?.applicationInbox?.fkServiceId,
      islocal: this.accompanyingConsumptive?.isLocalEvent,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.accompanyingConsumptive?.applicationInbox?.processId,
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
}
