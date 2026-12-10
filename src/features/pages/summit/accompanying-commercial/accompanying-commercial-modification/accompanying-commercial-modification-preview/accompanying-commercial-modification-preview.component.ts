import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { ServicesCalendarRequestSource } from '@shared/models/Services/services-calendar';
import { SummitModificationPreview } from './../../../../../../shared/models/features/summit/summit-shared-model/summit-modification-preview';
import { DatePipe, CommonModule, DecimalPipe } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { AccompanyingCommercialModificationService } from '@core/services/features/summit/accompanying-commercial-modification-service';
import { AlertService } from '@core/services/shared/alert.service';
import { LanguageService } from '@core/services/shared/language.service';
import { formatDateToISO } from '@core/utils/general-helper';
import { EditEventDateComponent } from '@features/pages/exhibition/informative/informative-preview/modals/edit-event-date/edit-event-date.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { ExhibitionModificationDecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/exhibition-modification-decision-and-agreement/exhibition-modification-decision-and-agreement.component';
import { requestInfo } from '@features/pages/meeting/meeting/request-info/request-info.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { EditNameModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { ModificationLocationComponent } from '@features/pages/summit/modification-preview-shared-sections/modification-location/modification-location.component';
import { ModificationMainRequestDetailsComponent } from '@features/pages/summit/modification-preview-shared-sections/modification-main-request-details/modification-main-request-details.component';
import { ModificationReasonComponent } from '@features/pages/summit/modification-preview-shared-sections/modification-reason/modification-reason.component';
import { SummitModificationEventNameComponent } from '@features/pages/summit/modification-preview-shared-sections/summit-modification-event-name/summit-modification-event-name.component';
import { TranslatePipe, TranslateModule, TranslateService } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { FileUploadComponent, FileUploadItem } from '@shared/file-upload';
import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { AccordionModule } from 'primeng/accordion';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { RequestInfoComponent } from '@features/pages/meeting/meeting/request-info/request-info.component';
import { Subject, takeUntil } from 'rxjs';
import { ActionButtonsConfig, ActionButtonsComponent } from '@shared/components/action-buttons';

@Component({
  selector: 'app-accompanying-commercial-modification-preview',
  imports: [
    CalendarDisplayTabComponent,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    TabsModule,
    DatePickerModule,
    InputTextModule,
    DatePipe,
    TranslatePipe,
    TranslateModule,
    CommonModule,
    DecimalPipe,
    FileUploadComponent,
    RequestInfoComponent,
    DateComponent,
    ExhibitionModificationDecisionAndAgreementComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    AttachmentOneFilePreviewComponent,
    SummitModificationEventNameComponent,
    ModificationMainRequestDetailsComponent,
    ModificationReasonComponent,
    ModificationLocationComponent,
    ActionButtonsComponent,
  ],
  templateUrl: './accompanying-commercial-modification-preview.component.html',
  styleUrl: './accompanying-commercial-modification-preview.component.scss',
})
export class AccompanyingCommercialModificationPreviewComponent {
  tabValue: string = '0';
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  //#region injects
  dialog = inject(MatDialog);
  languageService = inject(LanguageService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  service = inject(AccompanyingCommercialModificationService);
  alertService = inject(AlertService);
  items: MenuItem[] | undefined;
  translate = inject(TranslateService);
  private destroy$ = new Subject<void>();

  //#endregion

  //#region variables
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  home: MenuItem | undefined;
  attendance: any[] = [];
  // private route = inject(ActivatedRoute);

  workplanFiles: any[] = [];
  generalEventPlanFiles: any[] = [];
  eventLocationBookingFiles: any[] = [];
  businessPlanFiles: FileUploadItem[] = [];
  bokkEventLocationFiles: FileUploadItem[] = [];

  accompanyingCommercial!: SummitPreview;
  modification!: SummitModificationPreview;
  userProfile: any;

  get modificationPlace() {
    return this.modification?.summitPlace ?? this.modification?.summitModificationPlace;
  }

  //#endregion

  //#region calendar tab
  /**
   * The calendar tab is offered whatever the status of the request, but the
   * event can only be put on the portal calendar, or taken off it, in one of
   * the statuses listed in CALENDAR_EDITABLE_STATUSES (license issued, or
   * paid and in a civil defense status); any other status gets the
   * tab read-only.
   */
  @ViewChild(CalendarDisplayTabComponent) calendarTab?: CalendarDisplayTabComponent;

  /**
   * What the calendar tab works against: the modification request itself,
   * under its own request number. Built once in `ngOnInit`, so the tab input
   * keeps one reference and is not reset on every change-detection pass.
   */
  calendarRequest: ServicesCalendarRequestSource | null = null;

  /**
   * Whether the request has a calendar submission. It starts out as what the
   * preview was loaded with and is then kept in step with the tab, so the
   * page-level buttons swap over without reloading the request.
   */
  calendarRequestState: boolean | null = null;

  get hasCalendarRequest(): boolean {
    return (
      this.calendarRequestState ??
      !!(this.calendarRequest?.hasCalenderRequest || this.calendarRequest?.calenderDocs?.length)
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
    return isCalendarEditableStatus(this.modification?.inbox?.fkStatusId);
  }
  //#endregion

  ngOnInit() {
    this.modification = this.route.snapshot.data['data'];
    // The calendar is stored against the modification request itself
    this.calendarRequest = {
      requestNumber: this.modification?.requestNumber,
      applicationInbox: {
        id: this.modification?.inbox?.id,
        fkStatusId: this.modification?.inbox?.fkStatusId,
      },
      hasCalenderRequest: this.modification?.hasCalenderRequest,
      calenderDocs: this.modification?.calenderDocs,
    };
    this.accompanyingCommercial = this.modification?.summitDetails;
    this.userProfile = this.accompanyingCommercial?.creationUser;
    console.log('Cmodification', this.modification);
    console.log('commercial', this.accompanyingCommercial);

    this.initBreadcrumb();
    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.initBreadcrumb();
    });
  }

  private initBreadcrumb() {
    this.items = [{ label: this.translate.instant('REQUEST_DEATAILS.REQUEST_DETAILS_TITLE') }];
    this.home = {
      icon: 'pi pi-home',
      routerLink: '/',
      label: this.translate.instant('COMMON.HOME'),
    };
  }

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.languageService.getArAndEnProperty(item, baseProperty);
  }
  getPropretyArAndEnDynamic(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }

  get requestInfo(): requestInfo {
    return {
      applicationNumber: this.modification?.inbox?.applicationNumber ?? '—',
      requestNumber: this.modification?.inbox?.requestNumber,
      serviceNameAr: this.modification?.inbox?.serviceNameAr ?? '—',
      serviceNameEn: this.modification?.inbox?.serviceNameEn ?? '—',
      userFullNameAr: this.userProfile?.fullNameAr ?? '—',
      userFullNameEn: this.userProfile?.fullNameEn ?? '—',
      statusNameAr: this.modification?.statusNameAr ?? '—',
      statusNameEn: this.modification?.statusNameEn ?? '—',
      inboxCreationDate: this.modification?.inbox.creationDate ?? '—',
      employeeNameAr: this.modification?.inbox.employeeNameAr ?? '_',
      employeeNameEn: this.modification?.inbox.employeeNameEn ?? '_',
      fkStatusId: this.modification?.inbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.MODIFICATION,
      licenseDocId: this.modification.inbox.licenseDocId,
      licenseDocIdEn: this.modification.inbox.licenseDocIdEn,
      entityAr: this.modification?.inbox?.entityAr,
      entityEn: this.modification?.inbox?.entityEn,
      serviceId: this.modification?.inbox?.fkServiceId,
      islocal: false,
      isChangeModifcationDate: this.modification?.summitModifyToggle?.isDateChanged,
      isChangeModifcationPlace: this.modification?.summitModifyToggle?.isPlaceChanged,
      processId: this.modification?.inbox?.processId,
    };
  }

  navigateToParent() {
    this.router.navigate([
      '/accompanying-commercial-details',
      this.accompanyingCommercial.requestNumber,
    ]);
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
