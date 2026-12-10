import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { Component, ViewChild, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { RegionService } from '@core/services/lookups/region.service';
import { AlertService } from '@core/services/shared/alert.service';
import { formatDateToISO } from '@core/utils/general-helper';
import { CommercialPreviewAttendanceComponent } from '@features/pages/exhibition/commercial/commercial-preview/commercial-preview-sections/commercial-preview-attendance/commercial-preview-attendance.component';
import { EditEventDateComponent } from '@features/pages/exhibition/informative/informative-preview/modals/edit-event-date/edit-event-date.component';
import { EditLocationModalComponent } from '@features/pages/exhibition/informative/informative-preview/modals/edit-location-modal/edit-location-modal.component';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { EditNameModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '@features/pages/meeting/shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { buildCivilDefenseAttachActions } from '@features/pages/orders/safety-and-civil-defense-requirements-modal/civil-defense-attach-action';
import { EventManagerInformativePreviewComponent } from '@shared/components/managers/event-manager_informative_preview/event-manager.component';
import { AttachmentMultiFilePreviewComponent } from '@shared/components/shared-components/attachment-multi-file-preview/attachment-multi-file-preview.component';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
import { Lookup } from '@shared/models/features/workshop/workshop-details';
import { AccordionModule } from 'primeng/accordion';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { CommercialPreviewPlaceComponent } from '@features/pages/exhibition/commercial/commercial-preview/commercial-preview-sections/commercial-preview-place/commercial-preview-place.component';
import { SpeakersDataComponent } from '@features/pages/summit/summit-preview-shared-sections/speakers-data/speakers-data.component';
import { DecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { PreviewCivilDefenseComponent } from '@features/pages/exhibition/shared/preview-civil-defense/preview-civil-defense.component';
import { SafetyAndCivilDefenseRequirementsModalComponent } from '@features/pages/orders/safety-and-civil-defense-requirements-modal/safety-and-civil-defense-requirements-modal.component';
import { ConferenceService } from '@core/services/conference/conference-service';
import { ConferenceDataAndParticipantComponent } from './conference-accordions/conference-data-and-participant/conference-data-and-participant.component';

import { SummitDecisionTitleComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-decision-title/summit-decision-title.component';
import { ConferenceDecisionTitleComponent } from './conference-accordions/conference-decision-title/conference-decision-title.component';
import { SummitPreviewAttendanceComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-preview-attendance/summit-preview-attendance.component';
import { SummitPreviewPlaceComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-preview-place/summit-preview-place.component';
@Component({
  selector: 'app-conference-details',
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
    SummitPreviewAttendanceComponent,
    EventManagerInformativePreviewComponent,
    TranslatePipe,
    AttachmentMultiFilePreviewComponent,
    ActionButtonsComponent,
    DateComponent,
    CommercialPreviewPlaceComponent,
    SpeakersDataComponent,
    ConferenceDataAndParticipantComponent,
    ConferenceDecisionTitleComponent,
    SummitPreviewPlaceComponent,
  ],
  templateUrl: './conference-details.component.html',
  styleUrl: './conference-details.component.scss',
})
export class ConferenceDetailsComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  //#region injects
  dialog = inject(MatDialog);
  service = inject(ConferenceService);
  alertService = inject(AlertService);
  activatedRoute = inject(ActivatedRoute);
  lookupService = inject(RegionService);
  translateService = inject(TranslateService);

  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  conference: SummitPreview | undefined;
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
      !!(this.conference?.hasCalenderRequest || this.conference?.calenderDocs?.length)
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
    return isCalendarEditableStatus(this.conference?.applicationInbox?.fkStatusId);
  }

  ngOnInit() {
    this.conference = this.activatedRoute.snapshot.data['data'];
    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.conference?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.conference?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.conference?.applicationInbox?.applicationNumber,
        fkStatusId: this.conference?.applicationInbox?.fkStatusId || undefined,
      },
    };
    console.log(this.conference);
    this.items = [
      { label: this.translateService.instant('REQUEST_DEATAILS.REQUEST_DETAILS_TITLE') },
    ];
    this.attendance = [{}];
    this.home = {
      label: this.translateService.instant('COMMON.HOME'),
      icon: 'pi pi-home',
      routerLink: '/admin-home',
    };
    this.userProfile = this.conference?.creationUser;

    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.conference?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.conference?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.conference?.applicationInbox?.applicationNumber,
        fkStatusId: this.conference?.applicationInbox?.fkStatusId || undefined,
        dueDateGregorian:
          this.conference?.dueDateGregorian ?? this.conference?.applicationInbox?.dueDateGregorian,
      },
      customActions: buildCivilDefenseAttachActions(this.dialog, this.translateService, {
        requestNumber: this.conference?.applicationInbox?.requestNumber,
        fkServiceId: this.conference?.applicationInbox?.fkServiceId,
        fkStatusId: this.conference?.applicationInbox?.fkStatusId,
        civilDefenseDocId: this.conference?.civilDefenseDocId,
      }),
    };
  }
  openEditDateModal(): void {
    const dialogRef = this.dialog.open(EditEventDateComponent as any, {
      ...this.dialogSize,
      data: this.conference,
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
    const nameAr = this.conference?.nameAr ?? '';
    const nameEn = this.conference?.nameEn ?? '';
    const shortName = this.conference?.shortName ?? '';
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
        serviceData: this.conference,
        regions: this.regions,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onLocationUpdated(result);
    });
  }

  onEventNameUpdated(nameAr: string, nameEn: string, shortName: string) {
    if (this.conference) {
      this.conference.nameAr = nameAr;
      this.conference.nameEn = nameEn;
      this.conference.shortName = shortName;
      this.saveCommercial();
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
    if (this.conference) {
      this.conference.timeTo = timeTo;
      this.conference.timeFrom = timeFrom;
      this.conference.issueDateGregorian = formatDateToISO(issueDateGregorian);
      this.conference.issueDateHijri = issueDateHijri;
      this.conference.dueDateGregorian = formatDateToISO(dueDateGregorian);
      this.conference.dueDateHijri = dueDateHijri;
      this.saveCommercial();
    }
  }

  onLocationUpdated(data: any) {
    if (this.conference) {
      this.conference = data?.data;
      this.saveCommercial();
    }
  }
  
  get serviceAttachments(): ServiceAttachment[] {
    return this.conference?.serviceAttachments ?? [];
  }

  //#region private methods
  private saveCommercial() {
    this.service.updateConferenceInternal(this.conference!).subscribe({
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
      applicationNumber: this.conference?.applicationInbox?.applicationNumber ?? '—',
      requestNumber: this.conference?.applicationInbox?.requestNumber,
      serviceNameAr: this.conference?.applicationInbox.serviceNameAr ?? '—',
      serviceNameEn: this.conference?.applicationInbox.serviceNameEn ?? '—',
      userFullNameAr: this.conference?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.conference?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.conference?.statusNameAr ?? '—',
      statusNameEn: this.conference?.statusNameEn ?? '—',
      inboxCreationDate: this.conference?.applicationInbox.creationDate ?? '—',
      employeeNameAr: this.conference?.applicationInbox.employeeNameAr ?? '_',
      employeeNameEn: this.conference?.applicationInbox.employeeNameEn ?? '_',
      fkStatusId: this.conference?.applicationInbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.COMMERCIAL,
      licenseDocId: this.conference?.applicationInbox.licenseDocId,
      licenseDocIdEn: this.conference?.applicationInbox.licenseDocIdEn,
      entityAr: this.conference?.applicationInbox?.entityAr,
      entityEn: this.conference?.applicationInbox?.entityEn,
      serviceId: this.conference?.applicationInbox?.fkServiceId,
      islocal: this.conference?.isLocalEvent,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.conference?.applicationInbox?.processId,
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
