import { formatDateToISO } from '@core/utils/general-helper';
import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { MatDialog } from '@angular/material/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';
import { TabsModule } from 'primeng/tabs';
import { RatingModule } from 'primeng/rating';
import { SplitButton } from 'primeng/splitbutton';
import * as XLSX from 'xlsx';
import { TranslateModule } from '@ngx-translate/core';
import { BaseListComponent } from '@core/abstracts/base-components/base-list/base-list.component';
import { LanguageService } from '@core/services/shared/language.service';
import { StatusSplitedbycommaService } from '@shared/models/shared/services/splited-by-comma.service';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { ServiceEntityType } from '@shared/models/shared/service/service-entity-type';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { CustomValidators } from '@shared/validators/custom-validators';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { ToastService } from '@core/services/shared/toast.service';
import { VisaApplicationValidationOrderComponent } from '../visa-application-validation-order/visa-application-validation-order.component';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { EventReportService } from '@core/services/event-report/event-report.service';
import { EventReportList } from '@shared/models/Services/event-report/event-report-list';
import { EventReportFilter } from '@shared/models/Services/event-report/eventReport-filter';
import { ReportAfterEventAddModalComponent } from '@shared/report-after-event-add-modal/report-after-event-add-modal.component';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { EVENT_REPORT_STATUS_ENUM } from '@core/enums/event-report-status-enum';

@Component({
  selector: 'app-report-request-inbox',
  imports: [
    InputTextModule,
    TableModule,
    CommonModule,
    PaginatorModule,
    DatePickerModule,
    FormsModule,
    Select,
    RatingModule,
    TranslateModule,
    TranslateModule,
  ],
  templateUrl: './report-request-inbox.component.html',
  styleUrl: './report-request-inbox.component.scss',
})
export class ReportRequestInboxComponent extends BaseListComponent<
  EventReportList,
  ReportRequestInboxComponent,
  EventReportService,
  EventReportFilter
> {
  constructor() {
    super();
  }
  override openDialog(_item: EventReportList): void {
    throw new Error('Method not implemented.');
  }
  applicantService = inject(EventReportService);
  override langService = inject(LanguageService);
  Splitedbycomma = inject(StatusSplitedbycommaService);
  serviceEntityTypeService = inject(ServiceService);
  selectedServiceId: number | null = null;
  nav = inject(DynamicNavigationService);
  toastService = inject(ToastService);

  dialog = inject(MatDialog);

  override get service(): EventReportService {
    return this.applicantService;
  }

  enumService = inject(EnumService);
  EVENT_REPORT_STATUS_ENUM = EVENT_REPORT_STATUS_ENUM;
  SERVICE_TYPE_ENUM = SERVICE_TYPE_ENUM;
  processOptions: { label: string; value: number }[] = [];
  serviceOptions: { label: string; value: number }[] = [];
  statusOptions: { label: string; value: number }[] = [];

  filterModel: EventReportFilter = new EventReportFilter();
  appliedFilterModel: EventReportFilter = new EventReportFilter();
  items: MenuItem[] | undefined;
  private servicesCache: ServiceEntityType[] = [];
  private statusCache: any[] = [];

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  override initListComponent(): void {
    const resolved = this.activatedRoute.snapshot.data['inbox'];
    if (resolved) {
      this.list = resolved.list ?? [];
      this.paginationInfo = resolved.paginationInfo ?? null;
      this.appliedFilterModel = { ...this.filterModel };
    } else {
      this.search();
    }
    this.loadStatusOptions();
    this.loadServiceTypes();
    this.langService.languageChanged$.subscribe(() => {
      this.rebuildServiceOptions();
      this.rebuildStatusOptions();
    });
  }

  loadServiceTypes() {
    this.serviceEntityTypeService.load().subscribe({
      next: (list) => {
        this.servicesCache = list.filter((item) => item.isActive && item.parentServiceId !== null);
        this.rebuildServiceOptions();
      },
    });
  }

  private rebuildServiceOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.serviceOptions = this.servicesCache.map((o) => ({
      label: isArabic ? (o.nameAr ?? '') : ((o as any).nameEn ?? (o as any).name ?? ''),
      value: o.id,
    }));

    // (اختياري) لو PrimeNG بيكاش الـ selected label
    const current = this.filterModel.fkServiceId;
    this.filterModel.fkServiceId = null as any;
    queueMicrotask(() => (this.filterModel.fkServiceId = current));
  }

  onServiceChange(event: any) {
    this.selectedServiceId = event.value;
    this.filterModel.fkServiceId = this.selectedServiceId ?? null;
  }

  override loadList() {
    return this.service.loadMyReportsPaginated(this.paginationParams, {
      ...this.appliedFilterModel!,
    });
  }

  override search() {
    this.appliedFilterModel = { ...this.filterModel };
    this.appliedFilterModel.dueDateGregorianFrom = this.filterModel.dueDateGregorianFrom
      ? formatDateToISO(this.filterModel.dueDateGregorianFrom)
      : null;
    this.appliedFilterModel.dueDateGregorianTo = this.filterModel.dueDateGregorianTo
      ? formatDateToISO(this.filterModel.dueDateGregorianTo)
      : null;
    super.search();
  }

  override resetSearch(isStoredProcedure: boolean = false, filterModel?: EventReportFilter) {
    this.appliedFilterModel = filterModel ? { ...filterModel } : new EventReportFilter();
    super.resetSearch(isStoredProcedure, filterModel);
  }

  override onPageChange(event: PaginatorState): void {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;

    const pagination = new PaginationParams();
    pagination.pageNumber = this.first / this.rows + 1; // Convert PrimeNG pagination
    pagination.pageSize = this.rows;

    this.service
      .loadMyReportsPaginated(pagination, this.appliedFilterModel)
      .subscribe((response) => {
        this.list = response.list;
        this.paginationInfo = response.paginationInfo;
      });
  }

  protected override getBreadcrumbKeys() {
    // BaseListComponent will use this to build `items` / `home`
    return [{ labelKey: 'MY_ORDERS.BREADCRUMB_TITLE' }];
  }

  //#endregion

  //#region helpers (language / formatting)

  getCurrentLanguage() {
    return this.langService.getCurrentLanguage();
  }

  getLocalizedValue(model: any, enKey: keyof typeof model, arKey: keyof typeof model): string {
    return this.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? ((model[enKey] as string) ?? '')
      : ((model[arKey] as string) ?? '');
  }

  getReportStatusLabel(statusId?: number): string {
    if (statusId === this.EVENT_REPORT_STATUS_ENUM.BlockedForNonCompletion) {
      return this.translateService.instant('REPORT_REQUEST_INBOX.BLOCKED_FOR_NON_COMPLETION');
    }
    if (statusId === this.EVENT_REPORT_STATUS_ENUM.WaitingForCompletion) {
      return this.translateService.instant('REPORT_REQUEST_INBOX.WAITING_FOR_COMPLETION');
    }
    const status = this.statusCache.find((o) => o.id === statusId);
    return status ? this.getLocalizedValue(status, 'nameEn', 'nameAr') : '';
  }

  protected override mapModelToExcelRow(model: EventReportList): { [key: string]: any } {
    return {
      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_NUMBER')]:
        model.applicationNumber ?? '',

      [this.translateService.instant('MY_ORDERS.TABLE.SHORT_NAME')]: model.shortName ?? '',

      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_DATE')]: model.dueDateGregorian ?? '',

      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_TYPE')]: this.getLocalizedValue(
        model,
        'serviceNameEn',
        'serviceNameAr'
      ),
      [this.translateService.instant('MY_ORDERS.TABLE.REQUEST_STATUS')]: model.reportStatus ?? '',
    };
  }

  loadStatusOptions() {
    this.statusCache = [
      {
        id: this.EVENT_REPORT_STATUS_ENUM.BlockedForNonCompletion,
        nameAr: 'حظر لعدم الاستيفاء',
        nameEn: 'Blocked for Non-Completion',
      },
      {
        id: this.EVENT_REPORT_STATUS_ENUM.WaitingForCompletion,
        nameAr: 'بانتظار الاستيفاء',
        nameEn: 'Waiting for Completion',
      },
    ];
    this.rebuildStatusOptions();
  }

  private rebuildStatusOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.statusOptions = this.statusCache.map((o) => ({
      label: isArabic ? (o.nameAr ?? '') : (o.nameEn ?? ''),
      value: o.id,
    }));
  }

  override exportExcel(
    fileName: string = 'MyPresenceProofInquiry.xlsx',
    _isIncomingPermissions: boolean = false
  ): void {
    const allDataParams = {
      ...this.paginationParams,
      pageNumber: 1,
      pageSize: CustomValidators.defaultLengths.INT_MAX,
    };

    this.service
      .loadMyReportsPaginated(allDataParams, {
        ...this.appliedFilterModel!,
      })
      .subscribe({
        next: (response) => {
          const fullList = response.list || [];
          if (fullList.length === 0) {
            this.alertsService.showErrorMessage({ messages: ['COMMON.NO_DATA_TO_EXPORT'] });
            return;
          }

          const isRTL = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;
          const transformedData = fullList.map((item) => this.mapModelToExcelRow(item));
          const ws = XLSX.utils.json_to_sheet(transformedData);
          const wb: XLSX.WorkBook = XLSX.utils.book_new();
          wb.Workbook = { Views: [{ RTL: isRTL }] };
          XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
          XLSX.writeFile(wb, fileName);
        },
        error: (_) => {
          this.alertsService.showErrorMessage({ messages: ['COMMON.ERROR'] });
        },
      });
  }

  getStatusStyle(statusId: number, serviceId?: number) {
    switch (statusId) {
      case this.EVENT_REPORT_STATUS_ENUM.WaitingForCompletion:
        if (
          serviceId === this.SERVICE_TYPE_ENUM.COMMERCIAL ||
          serviceId === this.SERVICE_TYPE_ENUM.CONSUMPTIVE ||
          serviceId === this.SERVICE_TYPE_ENUM.INFORMATIVE ||
          serviceId === this.SERVICE_TYPE_ENUM.CONFERENCE ||
          serviceId === this.SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL ||
          serviceId === this.SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE ||
          serviceId === this.SERVICE_TYPE_ENUM.FORUM ||
          serviceId === this.SERVICE_TYPE_ENUM.SEMINAR
        ) {
          return { badge: 'badge-orange', dot: 'dot-orange' };
        }
        return { badge: 'badge-blue', dot: 'dot-blue' };

      case this.EVENT_REPORT_STATUS_ENUM.BlockedForNonCompletion:
        return { badge: 'badge-red', dot: 'dot-red' };

      default:
        return { badge: 'badge-gray', dot: 'dot-gray' };
    }
  }

  getProcessTypeText(statusId: number, serviceId?: number): string {
    if (statusId === this.EVENT_REPORT_STATUS_ENUM.BlockedForNonCompletion) {
      return this.translateService.instant('REPORT_REQUEST_INBOX.BLOCKED');
    }

    if (statusId === this.EVENT_REPORT_STATUS_ENUM.WaitingForCompletion) {
      if (
        serviceId === this.SERVICE_TYPE_ENUM.COMMERCIAL ||
        serviceId === this.SERVICE_TYPE_ENUM.CONSUMPTIVE ||
        serviceId === this.SERVICE_TYPE_ENUM.INFORMATIVE ||
        serviceId === this.SERVICE_TYPE_ENUM.CONFERENCE ||
        serviceId === this.SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL ||
        serviceId === this.SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE ||
        serviceId === this.SERVICE_TYPE_ENUM.FORUM ||
        serviceId === this.SERVICE_TYPE_ENUM.SEMINAR
      ) {
        return this.translateService.instant('REPORT_REQUEST_INBOX.REQUIRED_FOR_COMPLETION');
      }
      return this.translateService.instant('REPORT_REQUEST_INBOX.NOT_MANDATORY_FOR_COMPLETION');
    }

    return '---';
  }

  openReportAfterEventAddDialog(requestNumber: string, applicationNumber: string , fkServiceId: number): void {
    const dialogRef = this.dialog.open(ReportAfterEventAddModalComponent as any, {
      ...this.dialogSize,
      data: {
        requestNumber: requestNumber,
        applicationNumber: applicationNumber,
        fkServiceId: fkServiceId,
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result && result !== DIALOG_ENUM.CANCEL) {
        this.search();
      }
    });
  }
}
