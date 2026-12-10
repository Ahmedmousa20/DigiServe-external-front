import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { ServicesCalendarRequestSource } from '@shared/models/Services/services-calendar';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { DatePipe, CommonModule, DecimalPipe } from '@angular/common';
import { Component, inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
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
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { InformativeModificationV2 } from '@shared/models/features/exhibition/informative/informative-modification-v2/informative-modification-v2';
import { InformativeModificationV2Preview } from '@shared/models/features/exhibition/informative/informative-modification-v2/informative-modification-v2-preview';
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
import { InformativeModificationV2Service } from '@core/services/features/exhibition/informative-modificationV2';

@Component({
  selector: 'app-informative-modification-v2-preview',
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
  templateUrl: './informative-modification-v2-preview.component.html',
  styleUrl: './informative-modification-v2-preview.component.scss',
})
export class InformativeModificationV2PreviewComponent {
  tabValue: string = '0';
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  //#region injects
  dialog = inject(MatDialog);
  languageService = inject(LanguageService);
  route = inject(ActivatedRoute);
  service = inject(InformativeModificationV2Service);
  alertService = inject(AlertService);
  items: MenuItem[] | undefined;
  //#endregion

  //#region variables
  home: MenuItem | undefined;
  attendance: any[] = [];
  // private route = inject(ActivatedRoute);

  workplanFiles: any[] = [];
  generalEventPlanFiles: any[] = [];
  eventLocationBookingFiles: any[] = [];
  businessPlanFiles: FileUploadItem[] = [];
  bokkEventLocationFiles: FileUploadItem[] = [];

  informative!: any;
  Cmodification!: InformativeModificationV2Preview;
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
    this.informative = this.Cmodification?.informative;
    this.userProfile = this.informative?.creationUser;
    console.log('Cmodification', this.Cmodification);
    console.log('informative', this.informative);

    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
  openEditNameModal(): void {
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
      data: this.Cmodification?.informativeDate,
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
    this.Cmodification.informativeDate.timeTo = timeTo;
    this.Cmodification.informativeDate.timeFrom = timeFrom;
    this.Cmodification.informativeDate.issueDateGregorian = issueDateGregorian;
    this.Cmodification.informativeDate.issueDateHijri = issueDateHijri;
    this.Cmodification.informativeDate.dueDateGregorian = dueDateGregorian;
    this.Cmodification.informativeDate.dueDateHijri = dueDateHijri;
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

  // the backend does not persist isLocationCategoryPermenant, so derive it from the category's enum main
  get isPermanentLocation(): boolean {
    return this.Cmodification?.locationCategory?.fkEnumMainId === MAIN_ENUM.PERMENANT;
  }

  // temporary location files may come nested in informativePlace or flattened on the root
  getPlaceDoc(key: string): string | undefined {
    const modification = this.Cmodification as any;
    return modification?.informativePlace?.[key] ?? modification?.[key] ?? undefined;
  }

  // a date-only modification keeps the location of the parent request
  get isParentTemporaryLocation(): boolean {
    return this.informative?.locationCategory?.fkEnumMainId === MAIN_ENUM.TEMPORARY;
  }

  // the three temporary location files are shown when the place is changed to a temporary location, or
  // when only the date is changed and the parent request location is temporary, otherwise the event
  // location booking file only
  get showTemporaryLocationDocs(): boolean {
    return this.Cmodification?.informativeModifyToggle?.isPlaceChanged
      ? !this.isPermanentLocation
      : this.isParentTemporaryLocation;
  }

  get temporaryLocationDocs(): { labelKey: string; docId: string | undefined }[] {
    if (!this.showTemporaryLocationDocs) return [];
    return [
      {
        labelKey: 'REQUEST_DEATAILS.SITE_OWNER_APPROVAL_DOC_ID',
        docId: this.getPlaceDoc('siteOwnerApprovalDocId'),
      },
      {
        labelKey: 'REQUEST_DEATAILS.MUNICIPAL_NO_OBJECTION_OR_LICENSE',
        docId: this.getPlaceDoc('municipalLicenseDocId'),
      },
      {
        labelKey: 'REQUEST_DEATAILS.EVENT_ENGINEERING_PLAN',
        docId: this.getPlaceDoc('eventLayoutDocId'),
      },
    ].filter((doc) => !!doc.docId);
  }

  get bookEventLocationDocId(): string | undefined {
    if (this.showTemporaryLocationDocs) return undefined;
    return this.getPlaceDoc('bokkEventLocationDocId');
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
      isChangeModifcationDate: this.Cmodification?.informativeModifyToggle?.isDateChanged,
      isChangeModifcationPlace: this.Cmodification?.informativeModifyToggle?.isPlaceChanged,
      processId: this.Cmodification?.inbox?.processId,
    };
  }
}
