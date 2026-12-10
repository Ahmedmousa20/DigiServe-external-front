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
import { ForumService } from '@core/services/features/summit/forum-service';
import { ForumDataAndParticipantComponent } from './forum-accordions/forum-data-and-participant/forum-data-and-participant.component';
import { ForumDecisionTitleComponent } from './forum-accordions/forum-decision-title/forum-decision-title.component';
import { SummitPreviewAttendanceComponent } from '@features/pages/summit/summit-preview-shared-sections/summit-preview-attendance/summit-preview-attendance.component';
@Component({
  selector: 'app-forum-details',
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
    ForumDataAndParticipantComponent,
    ForumDecisionTitleComponent,
  ],
  templateUrl: './forum-details.component.html',
  styleUrl: './forum-details.component.scss',
})
export class ForumDetailsComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  //#region injects
  dialog = inject(MatDialog);
  service = inject(ForumService);
  alertService = inject(AlertService);
  activatedRoute = inject(ActivatedRoute);
  lookupService = inject(RegionService);
  translateService = inject(TranslateService);

  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  forum: SummitPreview | undefined;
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
      !!(this.forum?.hasCalenderRequest || this.forum?.calenderDocs?.length)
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
    return isCalendarEditableStatus(this.forum?.applicationInbox?.fkStatusId);
  }

  ngOnInit() {
    this.forum = this.activatedRoute.snapshot.data['data'];
    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.forum?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.forum?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.forum?.applicationInbox?.applicationNumber,
        fkStatusId: this.forum?.applicationInbox?.fkStatusId || undefined,
      },
    };
    console.log(this.forum);
    this.items = [{ label: this.translateService.instant('COMMON.BREADCRUMB_HOME') }];
    this.attendance = [{}];
    this.home = {
      label: this.translateService.instant('COMMON.HOME'),
      icon: 'pi pi-home',
      routerLink: '/my-orders',
    };
    this.userProfile = this.forum?.creationUser;

    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.forum?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.forum?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.forum?.applicationInbox?.applicationNumber,
        fkStatusId: this.forum?.applicationInbox?.fkStatusId || undefined,
        dueDateGregorian:
          this.forum?.dueDateGregorian ?? this.forum?.applicationInbox?.dueDateGregorian,
      },
      customActions: buildCivilDefenseAttachActions(this.dialog, this.translateService, {
        requestNumber: this.forum?.applicationInbox?.requestNumber,
        fkServiceId: this.forum?.applicationInbox?.fkServiceId,
        fkStatusId: this.forum?.applicationInbox?.fkStatusId,
        civilDefenseDocId: this.forum?.civilDefenseDocId,
      }),
    };
  }
  openEditDateModal(): void {
    const dialogRef = this.dialog.open(EditEventDateComponent as any, {
      ...this.dialogSize,
      data: this.forum,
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
    const nameAr = this.forum?.nameAr ?? '';
    const nameEn = this.forum?.nameEn ?? '';
    const shortName = this.forum?.shortName ?? '';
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
        serviceData: this.forum,
        regions: this.regions,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onLocationUpdated(result);
    });
  }

  onEventNameUpdated(nameAr: string, nameEn: string, shortName: string) {
    if (this.forum) {
      this.forum.nameAr = nameAr;
      this.forum.nameEn = nameEn;
      this.forum.shortName = shortName;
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
    if (this.forum) {
      this.forum.timeTo = timeTo;
      this.forum.timeFrom = timeFrom;
      this.forum.issueDateGregorian = formatDateToISO(issueDateGregorian);
      this.forum.issueDateHijri = issueDateHijri;
      this.forum.dueDateGregorian = formatDateToISO(dueDateGregorian);
      this.forum.dueDateHijri = dueDateHijri;
      this.saveCommercial();
    }
  }

  onLocationUpdated(data: any) {
    if (this.forum) {
      this.forum = data?.data;
      this.saveCommercial();
    }
  }

  get serviceAttachments(): ServiceAttachment[] {
    return this.forum?.serviceAttachments ?? [];
  }

  //#region private methods
  private saveCommercial() {
    this.service.updateForumInternal(this.forum!).subscribe({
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
      applicationNumber: this.forum?.applicationInbox?.applicationNumber ?? '—',
      requestNumber: this.forum?.applicationInbox?.requestNumber,
      serviceNameAr: this.forum?.applicationInbox.serviceNameAr ?? '—',
      serviceNameEn: this.forum?.applicationInbox.serviceNameEn ?? '—',
      userFullNameAr: this.forum?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.forum?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.forum?.statusNameAr ?? '—',
      statusNameEn: this.forum?.statusNameEn ?? '—',
      inboxCreationDate: this.forum?.applicationInbox.creationDate ?? '—',
      employeeNameAr: this.forum?.applicationInbox.employeeNameAr ?? '_',
      employeeNameEn: this.forum?.applicationInbox.employeeNameEn ?? '_',
      fkStatusId: this.forum?.applicationInbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.FORUM_TRADE,
      licenseDocId: this.forum?.applicationInbox.licenseDocId,
      licenseDocIdEn: this.forum?.applicationInbox.licenseDocIdEn,
      entityAr: this.forum?.applicationInbox?.entityAr,
      entityEn: this.forum?.applicationInbox?.entityEn,
      serviceId: this.forum?.applicationInbox?.fkServiceId,
      islocal: this.forum?.isLocalEvent,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.forum?.applicationInbox?.processId,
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
