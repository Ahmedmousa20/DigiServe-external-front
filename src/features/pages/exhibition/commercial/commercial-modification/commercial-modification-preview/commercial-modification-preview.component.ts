import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { ServicesCalendarRequestSource } from '@shared/models/Services/services-calendar';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { DatePipe, CommonModule, DecimalPipe } from '@angular/common';
import { Component, inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { CommercialModificationService } from '@core/services/features/exhibition/commercial-modification-service';
import { AlertService } from '@core/services/shared/alert.service';
import { LanguageService } from '@core/services/shared/language.service';
import { formatDateToISO } from '@core/utils/general-helper';
import { EditEventDateComponent } from '@features/pages/exhibition/informative/informative-preview/modals/edit-event-date/edit-event-date.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { ExhibitionModificationDecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/exhibition-modification-decision-and-agreement/exhibition-modification-decision-and-agreement.component';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { EditNameModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';
import { FileUploadComponent, FileUploadItem } from '@shared/file-upload';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialModification } from '@shared/models/features/exhibition/commercial/commercial-modification/commercial-modification';
import { CommercialModificationPreview } from '@shared/models/features/exhibition/commercial/commercial-modification/commercial-modification-preview';
import { AccordionModule } from 'primeng/accordion';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { ModificationReasonComponent } from '@features/pages/summit/modification-preview-shared-sections/modification-reason/modification-reason.component';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';

@Component({
  selector: 'app-commercial-modification-preview',
  imports: [
    CalendarDisplayTabComponent,
    ActionButtonsComponent,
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
    DatePipe,
    CommonModule,
    DecimalPipe,
    FileUploadComponent,
    RequestInfoComponent,
    DateComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    ExhibitionModificationDecisionAndAgreementComponent,
    ModificationReasonComponent,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './commercial-modification-preview.component.html',
  styleUrl: './commercial-modification-preview.component.scss',
})
export class CommercialModificationPreviewComponent {
  tabValue: string = '0';
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  //#region injects
  dialog = inject(MatDialog);
  languageService = inject(LanguageService);
  route = inject(ActivatedRoute);
  service = inject(CommercialModificationService);
  alertService = inject(AlertService);
  items: MenuItem[] | undefined;
  //#endregion

  //#region variables
  home: MenuItem | undefined;
  attendance: any[] = [];
  // private route = inject(ActivatedRoute);

  @ViewChild('businessPlanUploader') businessPlanUploader!: FileUploadComponent;
  @ViewChild('bokkEventLocationUploader') bokkEventLocationUploader!: FileUploadComponent;
  workplanFiles: any[] = [];
  generalEventPlanFiles: any[] = [];
  eventLocationBookingFiles: any[] = [];
  businessPlanFiles: FileUploadItem[] = [];
  bokkEventLocationFiles: FileUploadItem[] = [];

  commercial!: any;
  Cmodification!: CommercialModificationPreview;
  userProfile: any;
  //#endregion

  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };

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
    return isCalendarEditableStatus(this.Cmodification?.inbox?.fkStatusId);
  }
  //#endregion

  ngOnInit() {
    debugger;
    this.Cmodification = this.route.snapshot.data['list'];
    // The calendar is stored against the modification request itself
    this.calendarRequest = {
      requestNumber: this.Cmodification?.requestNumber,
      applicationInbox: {
        id: this.Cmodification?.inbox?.id,
        fkStatusId: this.Cmodification?.inbox?.fkStatusId,
      },
      hasCalenderRequest: this.Cmodification?.hasCalenderRequest,
      calenderDocs: this.Cmodification?.calenderDocs,
    };
    this.commercial = this.Cmodification?.commercial;
    this.userProfile = this.commercial?.creationUser;
    console.log('Cmodification', this.Cmodification);
    console.log('commercial', this.commercial);

    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
  ngAfterViewInit() {
    if (this.Cmodification?.workplanDocId) {
      this.businessPlanUploader.loadExistingFiles([this.Cmodification?.workplanDocId]);
    }

    if (this.Cmodification?.bokkEventLocationDocId) {
      this.bokkEventLocationUploader.loadExistingFiles([this.Cmodification.bokkEventLocationDocId]);
    }
  }

  openEditNameModal(): void {
    debugger;
    const arName = this.Cmodification?.nameAr ?? '';
    const enName = this.Cmodification?.nameEn ?? '';
    const shortName = this.Cmodification?.shortName ?? '';
    const dialogRef = this.dialog.open(EditNameModalComponent as any, {
      ...this.dialogSize,
      data: { arName, enName, shortName },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onEventNameUpdated(result?.arName, result?.enName, result?.shortName);
    });
  }

  onEventNameUpdated(arName: string, enName: string, shortName: string) {
    this.Cmodification.nameAr = arName;
    this.Cmodification.nameEn = enName;
    this.Cmodification.shortName = shortName;
    const payload = {
      nameAr: arName,
      nameEn: enName,
      shortName: shortName,
    };
    this.service.updateName(this.Cmodification?.requestNumber, payload).subscribe({
      next: (res) => {
        this.afterSave();
      },
    });
  }

  openEditDateModal(): void {
    const dialogRef = this.dialog.open(EditEventDateComponent as any, {
      ...this.dialogSize,
      data: this.Cmodification?.commercialDate,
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

  onDateUpdated(
    timeTo: any,
    timeFrom: any,
    issueDateGregorian: any,
    issueDateHijri: any,
    dueDateGregorian: any,
    dueDateHijri: any
  ) {
    this.Cmodification.commercialDate.timeTo = timeTo;
    this.Cmodification.commercialDate.timeFrom = timeFrom;
    this.Cmodification.commercialDate.issueDateGregorian = issueDateGregorian;
    this.Cmodification.commercialDate.issueDateHijri = issueDateHijri;
    this.Cmodification.commercialDate.dueDateGregorian = dueDateGregorian;
    this.Cmodification.commercialDate.dueDateHijri = dueDateHijri;
    const payload = {
      timeTo: timeTo,
      timeFrom: timeFrom,
      issueDateGregorian: formatDateToISO(issueDateGregorian),
      issueDateHijri: issueDateHijri,
      dueDateGregorian: formatDateToISO(dueDateGregorian),
      dueDateHijri: dueDateHijri,
    };
    this.service.updateDate(this.Cmodification?.requestNumber, payload).subscribe({
      next: (res) => {
        this.afterSave();
      },
    });
  }

  private afterSave() {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.languageService.getLocalizedArAndEn(item, baseProperty);
  }
  getPropretyArAndEnDynamic(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }

  get requestInfo(): requestInfo {
    return {
      applicationNumber: this.Cmodification?.inbox?.applicationNumber ?? '—',
      requestNumber: this.Cmodification?.inbox?.requestNumber,
      serviceNameAr: this.Cmodification?.inbox?.serviceNameAr ?? '—',
      serviceNameEn: this.Cmodification?.inbox?.serviceNameEn ?? '—',
      userFullNameAr: this.userProfile?.fullNameAr ?? '—',
      userFullNameEn: this.userProfile?.fullNameEn ?? '—',
      statusNameAr: this.Cmodification?.statusNameAr ?? '—',
      statusNameEn: this.Cmodification?.statusNameEn ?? '—',
      inboxCreationDate: this.Cmodification?.inbox.creationDate ?? '—',
      employeeNameAr: this.Cmodification?.inbox.employeeNameAr ?? '_',
      employeeNameEn: this.Cmodification?.inbox.employeeNameEn ?? '_',
      fkStatusId: this.Cmodification?.inbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.MODIFICATION,
      licenseDocId: this.Cmodification.inbox.licenseDocId,
      licenseDocIdEn: this.Cmodification.inbox.licenseDocIdEn,
      entityAr: this.Cmodification?.inbox?.entityAr,
      entityEn: this.Cmodification?.inbox?.entityEn,
      serviceId: this.Cmodification?.inbox?.fkServiceId,
      islocal: false,
      isChangeModifcationDate: this.Cmodification?.commercialModifyToggle?.isDateChanged,
      isChangeModifcationPlace: this.Cmodification?.commercialModifyToggle?.isPlaceChanged,
      processId: this.Cmodification?.inbox?.processId,
    };
  }
}
