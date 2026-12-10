import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { Component, ViewChild, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { SelectModule } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { SplitButton } from 'primeng/splitbutton';
import { DateAccordionComponent } from '../../../shared-exhibtion-component/date-accordion/date-accordion.component';
import { OwnerAccordionComponent } from '../../../shared-exhibtion-component/owner-accordion/owner-accordion.component';
import { SupportAttatchmentAccordionComponent } from '../../../shared-exhibtion-component/support-attatchment-accordion/support-attatchment-accordion.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { AuditHistoryTabComponent } from '@features/pages/meeting/shared-meeting-component/audit-history-tab/audit-history-tab.component';
import { CommercialPreviewAttendanceComponent } from '../commercial-preview-sections/commercial-preview-attendance/commercial-preview-attendance.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { EventManagerComponent } from '@shared/components/managers';
import { CommercialPreviewPlaceComponent } from '../commercial-preview-sections/commercial-preview-place/commercial-preview-place.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SupportingMaterialsEventComponent } from '@features/pages/exhibition/order-data-shared/supporting-materials-event/supporting-materials-event.component';
import { CommercialPreviewClassificationAndTitleComponent } from '../commercial-preview-sections/commercial-preview-classification-and-title/commercial-preview-classification-and-title.component';
import { CommercialPreviewParticipantsDataComponent } from '../commercial-preview-sections/commercial-preview-participants-data/commercial-preview-participants-data.component';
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
import { EventManagerInformativePreviewComponent } from '@shared/components/managers/event-manager_informative_preview/event-manager.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '@features/pages/meeting/shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { DecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { AttachmentMultiFilePreviewComponent } from '@shared/components/shared-components/attachment-multi-file-preview/attachment-multi-file-preview.component';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { PreviewCivilDefenseComponent } from "@features/pages/exhibition/shared/preview-civil-defense/preview-civil-defense.component";
import { CommonModule } from '@angular/common';
import { SafetyAndCivilDefenseRequirementsModalComponent } from '@features/pages/orders/safety-and-civil-defense-requirements-modal/safety-and-civil-defense-requirements-modal.component';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';

@Component({
  selector: 'app-commercial-details',
  imports: [
    CalendarDisplayTabComponent,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    Textarea,
    TabsModule,
    DecisionAndAgreementComponent,
    DecisionLogTabComponent,
    PillPaymentTabComponent,
    RequestsModificationAndRelatedRequestsTabComponent,
    AuditHistoryTabComponent,
    RequestInfoComponent,
    CommercialPreviewAttendanceComponent,
    DateComponent,
    EventManagerInformativePreviewComponent,
    CommercialPreviewPlaceComponent,
    TranslatePipe,
    SupportingMaterialsEventComponent,
    CommercialPreviewClassificationAndTitleComponent,
    CommercialPreviewParticipantsDataComponent,
    RouterLink,
    AttachmentMultiFilePreviewComponent,
    ActionButtonsComponent,
    PreviewCivilDefenseComponent,
    CommonModule,
  ],
  templateUrl: './commercial-details.component.html',
  styleUrl: './commercial-details.component.scss',
})
export class CommercialDetailsComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  //#region injects
  dialog = inject(MatDialog);
  service = inject(CommercialService);
  alertService = inject(AlertService);
  activatedRoute = inject(ActivatedRoute);
  lookupService = inject(RegionService);
  translateService = inject(TranslateService);

  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  commercialData: CommercialPreview | undefined;
  attendance: any[] = [];
  userProfile: any;
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  // regions: Lookup[] = [];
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
      !!(this.commercialData?.hasCalenderRequest || this.commercialData?.calenderDocs?.length)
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
    return isCalendarEditableStatus(this.commercialData?.applicationInbox?.fkStatusId);
  }

  ngOnInit() {
    this.commercialData = this.activatedRoute.snapshot.data['data'];
    console.log(this.commercialData);
    this.items = [{ label: this.translateService.instant('COMMON.HOME') }];
    this.attendance = [{}];
    this.home = {
      label: this.translateService.instant('COMMON.HOME'),
      icon: 'pi pi-home',
      routerLink: '/admin-home',
    };

    this.userProfile = this.commercialData?.creationUser;

    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.commercialData?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.commercialData?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.commercialData?.applicationInbox?.applicationNumber,
        fkStatusId: this.commercialData?.applicationInbox?.fkStatusId || undefined,
        dueDateGregorian:
          this.commercialData?.dueDateGregorian ??
          this.commercialData?.applicationInbox?.dueDateGregorian,
        processId: this.commercialData?.applicationInbox?.processId || undefined
      },
      customActions: this.buildCivilDefenseActions(),
    };
    // this.getRegions();
  }

  /**
   * The attach-requirements modal lives in the features layer, so the details page owns this
   * action - the shared action-buttons component must not import from @features.
   */
  private buildCivilDefenseActions(): MenuItem[] {
    const statusId = this.commercialData?.applicationInbox?.fkStatusId;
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
        requestNumber: this.commercialData?.applicationInbox?.requestNumber,
        fkServiceId: this.commercialData?.applicationInbox?.fkServiceId,
        fkStatusId: this.commercialData?.applicationInbox?.fkStatusId,
        civilDefenseDocId: this.commercialData?.civilDefenseDocId,
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      // Status and attachments change server-side; reload so the page reflects them.
      if (result) window.location.reload();
    });
  }

  get serviceAttachments(): ServiceAttachment[] {
    return this.commercialData?.serviceAttachments ?? [];
  }

  //#endregion
  get requestInfo(): requestInfo {
    return {
      applicationNumber: this.commercialData?.applicationInbox.applicationNumber ?? '—',
      requestNumber: this.commercialData?.applicationInbox.requestNumber,
      serviceNameAr: this.commercialData?.applicationInbox.serviceNameAr ?? '—',
      serviceNameEn: this.commercialData?.applicationInbox.serviceNameEn ?? '—',
      userFullNameAr: this.commercialData?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.commercialData?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.commercialData?.statusNameAr ?? '—',
      statusNameEn: this.commercialData?.statusNameEn ?? '—',
      inboxCreationDate: this.commercialData?.applicationInbox.creationDate ?? '—',
      employeeNameAr: this.commercialData?.applicationInbox.employeeNameAr ?? '_',
      employeeNameEn: this.commercialData?.applicationInbox.employeeNameEn ?? '_',
      applicationInbox: this.commercialData?.applicationInbox,
      fkStatusId: this.commercialData?.applicationInbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.COMMERCIAL,
      licenseDocId: this.commercialData?.applicationInbox.licenseDocId,
      licenseDocIdEn: this.commercialData?.applicationInbox.licenseDocIdEn,
      entityAr: this.commercialData?.applicationInbox?.entityAr,
      entityEn: this.commercialData?.applicationInbox?.entityEn,
      serviceId: this.commercialData?.applicationInbox?.fkServiceId,
      islocal: this.commercialData?.isLocalEvent,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.commercialData?.applicationInbox?.processId,
    };
  }
  onActionPerformed(event: { action: string; item?: any }): void {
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

  // getRegions() {
  //   return this.lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION).subscribe({
  //     next: (res) => {
  //       this.regions = res;
  //     },
  //   });
  // }
}
