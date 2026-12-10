import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { ServicesCalendarRequestSource } from '@shared/models/Services/services-calendar';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { DatePipe, CommonModule, DecimalPipe } from '@angular/common';
import { Component, inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { CommercialModificationService } from '@core/services/features/exhibition/commercial-modification-service';
import { ConsumptiveModificationService } from '@core/services/features/exhibition/consumptive-modification-service';
import { AlertService } from '@core/services/shared/alert.service';
import { LanguageService } from '@core/services/shared/language.service';
import { formatDateToISO } from '@core/utils/general-helper';
import { ExhibitionModificationDecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/exhibition-modification-decision-and-agreement/exhibition-modification-decision-and-agreement.component';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { EditDateModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-date-modal/edit-date-modal.component';
import { EditNameModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { TranslatePipe, TranslateModule, TranslateService } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { FileUploadComponent, FileUploadItem } from '@shared/file-upload';
import { ConsumptiveModificationPreview } from '@shared/models/features/exhibition/consumptive/consumptive-modification/consumptive-modification-preview';
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';
import { AccordionModule } from 'primeng/accordion';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { ConsumptivePreviewDateComponent } from '../../consumptive-preview/consumptive-preview-sections/consumptive-preview-date/consumptive-preview-date.component';
import { Subject, takeUntil } from 'rxjs';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';

@Component({
  selector: 'app-consumptive-modification-preview',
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
    ExhibitionModificationDecisionAndAgreementComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    AttachmentOneFilePreviewComponent,
    ConsumptivePreviewDateComponent,
  ],
  templateUrl: './consumptive-modification-preview.component.html',
  styleUrl: './consumptive-modification-preview.component.scss',
})
export class ConsumptiveModificationPreviewComponent {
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
  service = inject(ConsumptiveModificationService);
  alertService = inject(AlertService);
  items: MenuItem[] | undefined;
  translate = inject(TranslateService);
  paymentService = inject(SystemSettingsService);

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

  consumptive!: ConsumptivePreview;
  Cmodification!: ConsumptiveModificationPreview;
  userProfile: any;
  private destroy$ = new Subject<void>();
  servicePrice: any;
  serviceFees: number = 0;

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
    this.consumptive = this.Cmodification?.consumptive;
    this.userProfile = this.consumptive?.creationUser;
    console.log('Cmodification', this.Cmodification);
    console.log('consumptive', this.consumptive);
    this.initBreadcrumb();
    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.initBreadcrumb();
    });
    this.attendance = [{}];

    this.getPaymentFeesOfService();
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
      isChangeModifcationDate: this.Cmodification?.consumptiveModifyToggle?.isDateChanged,
      isChangeModifcationPlace: this.Cmodification?.consumptiveModifyToggle?.isPlaceChanged,
      processId: this.Cmodification?.inbox?.processId,
      customFees: this.serviceFees,
    };
  }

  navigateToParent() {
    this.router.navigate(['/consumptive-request-decision', this.consumptive.requestNumber]);
  }

  //#region calc fees

  getPaymentFeesOfService(): void {
    if (!this.Cmodification?.inbox?.fkServiceId) return;
    this.paymentService
      .getServicePriceByServiceId(this.Cmodification?.inbox?.fkServiceId, false)
      .subscribe({
        next: (servicePrice) => {
          this.servicePrice = servicePrice;
          this.calculateFinalFeesOfModification();
        },
        error: (error) => {
          console.error('Error loading service price', error);
        },
      });
  }

  calculateFinalFeesOfModification() {
    const dateFee = this.Cmodification.consumptiveModifyToggle?.isDateChanged
      ? Number(this.servicePrice?.modificatonDate || 0)
      : 0;

    const placeFee = this.Cmodification.consumptiveModifyToggle?.isPlaceChanged
      ? Number(this.servicePrice?.modificatonLocation || 0)
      : 0;

    const modificationFees = dateFee + placeFee;

    // عدد الأيام القديمة
    const oldDays = Number(this.Cmodification.consumptive?.totalDays) || 0;
    let newDays = 0;
    // عدد الأيام الجديدة
    if (this.Cmodification.consumptiveDate?.isEventHeldOnSeparateDays) {
      newDays = this.totalDaysOfConsumptiveDatesSelected;
    } else {
      newDays = this.calculateDaysInclusive(
        this.Cmodification.consumptiveDate?.issueDateGregorian,
        this.Cmodification.consumptiveDate?.dueDateGregorian
      );
    }

    // مدة الدورة وسعرها
    const daysPerCycle = 7;
    const cyclePrice = Number(this.servicePrice?.new || 0);

    const oldCycles = Math.ceil(oldDays / daysPerCycle);
    const newCycles = Math.ceil(newDays / daysPerCycle);

    // عدد الدورات الإضافية فقط
    const extraCycles = Math.max(0, newCycles - oldCycles);

    // المبلغ المطلوب للدورات الجديدة فقط
    const additionalPayment = extraCycles * cyclePrice;

    this.serviceFees = additionalPayment + modificationFees;
  }

  calculateFinalFees() {
    this.serviceFees =
      (this.Cmodification.consumptiveModifyToggle.isDateChanged
        ? this.servicePrice?.modificatonDate
        : 0) +
      (this.Cmodification.consumptiveModifyToggle.isPlaceChanged
        ? this.servicePrice?.modificatonLocation
        : 0);
  }

  // TOTAL DAYS OF ALL CONSUMPTIVE DATES WHICH SELECTED
  get totalDaysOfConsumptiveDatesSelected(): number {
    return (
      this.Cmodification.consumptiveDate?.consumptiveDates?.reduce((acc: number, item: any) => {
        const start = new Date(item.issueDateGregorian);
        const end = new Date(item.dueDateGregorian);
        const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        return acc + diff;
      }, 0) ?? 0
    );
  }

  calculateDaysInclusive(startDate: Date | string, endDate: Date | string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffInMs = Math.abs(end.getTime() - start.getTime());

    return Math.floor(diffInMs / (1000 * 60 * 60 * 24)) + 1;
  }
  //#endregion
}
