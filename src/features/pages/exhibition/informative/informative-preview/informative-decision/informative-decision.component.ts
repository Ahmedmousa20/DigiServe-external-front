import { isCalendarEditableStatus } from '@core/constants/calendar-editable-statuses';
import { APPLICATION_PROCESS_ENUM } from '@core/enums/application_process_enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';
import { CalendarDisplayTabComponent } from '@shared/components/calendar-display-tab/calendar-display-tab.component';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { Component, ViewChild, inject } from '@angular/core';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { REQUEST_PROCESS_TYPE_ENUM } from '@core/enums/request-process-type-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { SelectModule } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { AuditHistoryTabComponent } from '@features/pages/meeting/shared-meeting-component/audit-history-tab/audit-history-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '@features/pages/meeting/shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { TranslateModule } from '@ngx-translate/core';
import { DateTimeDateComponent } from '@features/pages/meeting/workshop/workshop-modification/steps/data-place-step/subComponents/date-time-date/date-time-date.component';
import { EventManagerComponent } from '@shared/components/managers';
import { EditEventDateComponent } from '../modals/edit-event-date/edit-event-date.component';
import { ActivatedRoute, Router } from '@angular/router';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { AlertService } from '@core/services/shared/alert.service';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { EditLocationModalComponent } from '../modals/edit-location-modal/edit-location-modal.component';
import { EditEventNameComponent } from '../modals/edit-event-name/edit-event-name.component';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
import { formatDateToISO } from '@core/utils/general-helper';
import { BasicDataComponent } from '../../../order-data-shared/basic-data/basic-data.component';
import { DateComponent } from '../../../order-data-shared/date/date.component';
import { EventManagerInformativePreviewComponent } from '@shared/components/managers/event-manager_informative_preview/event-manager.component';
import { AttendanceComponent } from '../../../order-data-shared/attendance/attendance.component';
import { PlaceDataComponent } from '@features/pages/meeting/workshop/workshop-modification/steps/data-place-step/subComponents/place-data/place-data.component';
import { SupportingMaterialsEventComponent } from '../../../order-data-shared/supporting-materials-event/supporting-materials-event.component';
import { PlaceComponent } from '../../../order-data-shared/place/place.component';
import { PillPaymentTabComponent } from '../../../non-profit-exhibition/pill-payment-tab/pill-payment-tab.component';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';
import { SplitButton } from 'primeng/splitbutton';
import { LanguageService } from '@core/services/shared/language.service';
import { RelatedRequests } from '@shared/models/features/workshop/workhop/related-requests';
import { Invoice } from '@shared/models/features/workshop/workhop/Invoice';
import { InvoiceModel } from '../../../../../../core/Interfaces/InvoiceModel';
import { Subject, takeUntil } from 'rxjs';
import { DecisionAndAgreementComponent } from '../../../shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { AttachmentMultiFilePreviewComponent } from '@shared/components/shared-components/attachment-multi-file-preview/attachment-multi-file-preview.component';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { PreviewCivilDefenseComponent } from "@features/pages/exhibition/shared/preview-civil-defense/preview-civil-defense.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-introductory-decision',
  imports: [
    CalendarDisplayTabComponent,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    RequestsModificationAndRelatedRequestsTabComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    TabsModule,
    RequestInfoComponent,
    DecisionAndAgreementComponent,
    TranslateModule,
    AttendanceComponent,
    BasicDataComponent,
    DateComponent,
    EventManagerInformativePreviewComponent,
    SupportingMaterialsEventComponent,
    PlaceComponent,
    SplitButton,
    AttachmentMultiFilePreviewComponent,
    PreviewCivilDefenseComponent,
    CommonModule,
  ],
  templateUrl: './informative-decision.component.html',
  styleUrl: './informative-decision.component.scss',
})
export class InformativeDecisionComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';
  actions: MenuItem[] = [];
  userProfile: any;
  invoice: any;
  //#region injects
  dialog = inject(MatDialog);
  service = inject(InformativeService);
  alertService = inject(AlertService);
  langService = inject(LanguageService);
  router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly applicantService = inject(ApplicantInboxRequestService);
  private readonly navigation = inject(DynamicNavigationService);
  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  InformativeData: InformativePreview | undefined;
  relatedRequests: RelatedRequests[] = [];
  attendance: any[] = [];
  translate = this.langService.translateService;
  private destroy$ = new Subject<void>();

  //#endregion

  @ViewChild(RequestInfoComponent) requestInfoComponent?: RequestInfoComponent;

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
      !!(this.InformativeData?.hasCalenderRequest || this.InformativeData?.calenderDocs?.length)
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
    return isCalendarEditableStatus(this.InformativeData?.applicationInbox?.fkStatusId);
  }

  ngOnInit() {
    this.InformativeData = this.activatedRoute.snapshot.data['list'].informativeDetails;
    this.buildActions();

    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.buildActions(); // 🔥 rebuild labels with the new language
    });

    console.log(this.InformativeData);
    this.userProfile = this.InformativeData?.creationUser;
    console.log(this.userProfile);
    console.log(this.InformativeData?.relatedRequests);
    this.relatedRequests = (this.InformativeData?.relatedRequests ?? []) as RelatedRequests[];
    this.invoice = this.InformativeData?.invoice ?? null;

    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
  private buildActions(): void {
    const inbox = this.InformativeData?.applicationInbox;
    const status = inbox?.fkStatusId;
    const requestNumber = inbox?.requestNumber || this.InformativeData?.requestNumber;
    const actions: MenuItem[] = [];

    if (
      status === APPLICATION_STATUS_ENUM.LicenseIssued &&
      (this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? inbox?.licenseDocId
        : inbox?.licenseDocIdEn)
    ) {
      actions.push({
        label: this.translate.instant('workshopRequest.actionsMenu.download'),
        styleClass: 'menu-right pdf-option',
      },
      {
        label: this.translate.instant('workshopRequest.actionsMenu.editRequest'),
        styleClass: 'menu-right',
        command: () => this.startModification(),
      },
      {
        label: this.translate.instant('workshopRequest.actionsMenu.visaAttestation'),
        styleClass: 'menu-right',
      },
      {
        label: this.translate.instant('workshopRequest.actionsMenu.selfAssessment'),
        styleClass: 'menu-left',
      },
      {
        label: this.translate.instant('workshopRequest.actionsMenu.cancelRequest'),
        styleClass: 'menu-left',
        command: () =>
          this.router.navigate([
            `/informative-cancellation/${this.InformativeData?.requestNumber}/create`,
          ]),
      },
      {
        command: () => this.requestInfoComponent?.previewLicense(),
      });
    }

    const dueDate = new Date(
      inbox?.dueDateGregorian || this.InformativeData?.dueDateGregorian || ''
    );
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    const canChangeRequest =
      (status === APPLICATION_STATUS_ENUM.LicenseIssued ||
        status === APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements ||
        status === APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection ||
        status === APPLICATION_STATUS_ENUM.AwaitingForPreviewCivilDefens) &&
      dueDate >= today;

    if (requestNumber && canChangeRequest) {
      actions.push(
        {
          label: this.translate.instant('workshopRequest.actionsMenu.editRequest'),
          styleClass: 'menu-right',
          command: () => this.router.navigate(['/informative-modification', requestNumber]),
        },
        {
          label: this.translate.instant('workshopRequest.actionsMenu.cancelRequest'),
          styleClass: 'menu-left',
          command: () =>
            this.router.navigate(['/informative-cancellation', requestNumber, 'create']),
        }
      );
    }

    if (
      requestNumber &&
      status != null &&
      inbox?.processId === REQUEST_PROCESS_TYPE_ENUM.NEW &&
      status !== APPLICATION_STATUS_ENUM.Draft &&
      status !== APPLICATION_STATUS_ENUM.RequestRejected
    ) {
      actions.push({
        label: this.translate.instant('workshopRequest.actionsMenu.copyRequest'),
        styleClass: 'menu-left',
        command: () => this.router.navigate(['/informative/copy', requestNumber]),
      });
    }

    this.actions = actions;
  }

  private startModification(): void {
    const requestNumber =
      this.InformativeData?.applicationInbox?.requestNumber ||
      this.InformativeData?.requestNumber ||
      this.activatedRoute.snapshot.paramMap.get('informativeRequestNumber');

    if (!requestNumber) {
      this.showModificationAlert('COMMON.MESSAGES.REQUEST_NUMBER_MISSING');
      return;
    }

    const showRejection = (reason?: string) => {
      const key = `COMMON.${reason}_MODIFICATION`;
      this.showModificationAlert(
        reason && this.translate.instant(key) !== key ? key : 'COMMON.SOMETHING_WENT_WRONG'
      );
    };

    this.applicantService
      .guaranteeRelatedRequestCreation(requestNumber, APPLICATION_PROCESS_ENUM.MODIFICATION_REQUEST)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response?.data) {
            this.navigation.navigate(
              { fkServiceId: SERVICE_TYPE_ENUM.INFORMATIVE, requestNumber },
              true
            );
          } else {
            showRejection(response?.message);
          }
        },
        error: (error) => showRejection(error?.error?.error?.messageKey),
      });
  }

  private showModificationAlert(message: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: { title: 'INFORMATIVE.SORRY', message },
    });
  }

  openEditDateModal(): void {
    const dialogRef = this.dialog.open(EditEventDateComponent as any, {
      ...this.dialogSize,
      data: this.InformativeData,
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
    const arName = this.InformativeData?.nameAr ?? '';
    const enName = this.InformativeData?.nameEn ?? '';
    const dialogRef = this.dialog.open(EditEventNameComponent as any, {
      ...this.dialogSize,
      data: { arName, enName },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onEventNameUpdated(result?.arName, result?.enName);
    });
  }

  openEditLocationModal(): void {
    const dialogRef = this.dialog.open(EditLocationModalComponent as any, {
      ...this.dialogSize,
      data: this.InformativeData,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      this.onLocationUpdated(result);
    });
  }

  onEventNameUpdated(arName: string, enName: string) {
    if (this.InformativeData) {
      this.InformativeData.nameAr = arName;
      this.InformativeData.nameEn = enName;
      this.buildActions();
      this.saveInformative();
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
    if (this.InformativeData) {
      this.InformativeData.timeTo = timeTo;
      this.InformativeData.timeFrom = timeFrom;
      this.InformativeData.issueDateGregorian = formatDateToISO(issueDateGregorian);
      this.InformativeData.issueDateHijri = issueDateHijri;
      this.InformativeData.dueDateGregorian = formatDateToISO(dueDateGregorian);
      this.InformativeData.dueDateHijri = dueDateHijri;
      this.saveInformative();
    }
  }

  onLocationUpdated(data: any) {
    if (this.InformativeData) {
      this.InformativeData = data?.data;
      this.buildActions();
      this.saveInformative();
    }
  }

  get serviceAttachments(): ServiceAttachment[] {
    console.log(this.InformativeData?.serviceAttachments);
    return this.InformativeData?.serviceAttachments ?? [];
  }

  //#region private methods
  private saveInformative() {
    this.service.updateInformativePreviewInternal(this.InformativeData!).subscribe({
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
      applicationNumber: this.InformativeData?.applicationInbox?.applicationNumber ?? '—',
      requestNumber: this.InformativeData?.applicationInbox?.requestNumber,
      serviceNameAr: this.InformativeData?.serviceNameAr ?? '—',
      serviceNameEn: this.InformativeData?.serviceNameEn ?? '—',
      userFullNameAr: this.InformativeData?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.InformativeData?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.InformativeData?.statusNameAr ?? '—',
      statusNameEn: this.InformativeData?.statusNameEn ?? '—',
      inboxCreationDate: this.InformativeData?.inboxCreationDate ?? '—',
      employeeNameAr: this.InformativeData?.employeeNameAr ?? '_',
      employeeNameEn: this.InformativeData?.employeeNameEn ?? '_',
      applicationInbox: this.InformativeData?.applicationInbox ?? '_',
      fkStatusId: this.InformativeData?.applicationInbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.INFORMATIVE,
      licenseDocId: this.InformativeData?.applicationInbox.licenseDocId,
      licenseDocIdEn: this.InformativeData?.applicationInbox.licenseDocIdEn,
      entityAr: this.InformativeData?.applicationInbox?.entityAr,
      entityEn: this.InformativeData?.applicationInbox?.entityEn,
      serviceId: this.InformativeData?.applicationInbox?.fkServiceId ?? 0,
      islocal: false,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.InformativeData?.applicationInbox?.processId ?? 0,
    };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // canMakeDecision(): boolean {
  //   return this.applicationInboxRequest?.fkStatusId != STATUS_ENUM.PENDING_REQUEST_SELECTION;
  // }
}
