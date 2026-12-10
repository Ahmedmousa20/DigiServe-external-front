import { Component, inject, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { DatePicker } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { SplitButton } from 'primeng/splitbutton';
import { TableModule } from 'primeng/table';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { BaseListComponent } from '@core/abstracts/base-components/base-list/base-list.component';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { STATUS_ENUM } from '@core/enums/status-enum';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { VisaService } from '@core/services/features/visa/visa-service';
import { BaseLookupModel } from '@features/lookups/base-lookup-model';
import { userProfile } from '@shared/models/features/Login/Profile';
import { EntityType } from '@shared/models/features/Master/Service/service';
import { Visa } from '@shared/models/features/visa/visa';
import { VisaFilter } from '@shared/models/features/visa/visa-filter';
import { FormsModule } from '@angular/forms';
import { StatusSplitedbycommaService } from '@shared/models/shared/services/splited-by-comma.service';
import { ServiceEntityType } from '@shared/models/shared/service/service-entity-type';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { MenuItem } from 'primeng/api';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';

@Component({
  selector: 'app-visa-application-validation-order',
  imports: [
    TranslateModule,
    InputTextModule,
    DatePicker,
    Select,
    TableModule,
    SplitButton,
    Paginator,
    DatePipe,
    CommonModule,
    FormsModule,
  ],
  providers: [DatePipe],
  templateUrl: './visa-application-validation-order.component.html',
  styleUrl: './visa-application-validation-order.component.scss',
})
export class VisaApplicationValidationOrderComponent extends BaseListComponent<
  Visa,
  any,
  VisaService,
  VisaFilter
> {
  override dialogSize: any;

  private servicesCache: ServiceEntityType[] = [];
  private statusCache: any[] = [];
  private processCache: any[] = [];
  statusOptions: { label: string; value: number }[] = [];
  processOptions: { label: string; value: number }[] = [];
  serviceOptions: { label: string; value: number }[] = [];
  actions: MenuItem[] = [];

  private _filterModel = new VisaFilter();

  datePipe = inject(DatePipe);
  private visaService = inject(VisaService);
  nav = inject(DynamicNavigationService);
  router = inject(Router);
  Splitedbycomma = inject(StatusSplitedbycommaService);
  enumService = inject(EnumService);
  serviceEntityTypeService = inject(ServiceService);

  APPLICATION_STATUS_ENUM = APPLICATION_STATUS_ENUM;
  private actionsCache = new Map<string, MenuItem[]>();

  override get filterModel(): VisaFilter {
    return this._filterModel;
  }
  override set filterModel(val: VisaFilter) {
    this._filterModel = val;
  }
  override get service(): VisaService {
    return this.visaService;
  }

  override openDialog(nationality: Visa): void {}

  override initListComponent(): void {
    this.paginationParams.orderBy = 'CreationDate';
    this.paginationParams.sortDir = 'DESC';
    this.paginationInfo = { totalItems: 0 } as any;
    this.search();

    this.loadStatusOptions();
    this.loadServiceTypes();
    this.loadProcessOptions();
    this.langService.languageChanged$.subscribe(() => {
      this.rebuildServiceOptions();
      this.rebuildStatusOptions();
      this.rebuildProcessOptions();
    });
  }

  protected override getBreadcrumbKeys(): {
    labelKey: string;
    icon?: string;
    routerLink?: string;
  }[] {
    return [];
  }

  protected override mapModelToExcelRow(model: any, index: number): { [key: string]: any } {
    return {
      [this.translateService.instant('VISA_LIST.TABLE_HEADERS.REQUEST_NUMBER')]:
        model.applicationNumber,
      [this.translateService.instant('VISA_LIST.TABLE_HEADERS.CREATION_DATE')]: model.creationDate
        ? this.datePipe.transform(model.creationDate, 'dd/MM/yyyy HH:mm')
        : '',
      [this.translateService.instant('VISA_LIST.TABLE_HEADERS.REQUESTING_ENTITY')]:
        model.entityName(),
      [this.translateService.instant('VISA_LIST.TABLE_HEADERS.EVENT_TYPE')]: model.getServiceName(),
      [this.translateService.instant('VISA_LIST.TABLE_HEADERS.REQUEST_STATUS')]: model.statusName(),
    };
  }

  isManagerOrGeneral() {
    return false;
  }

  getStatusStyle(statusId: number) {
    switch (statusId) {
      case this.APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements:
        return { badge: 'badge-orange', dot: 'dot-orange' };

      case this.APPLICATION_STATUS_ENUM.PendingInvoicePayment:
        return { badge: 'badge-orange', dot: 'dot-orange' };

      case this.APPLICATION_STATUS_ENUM.LicenseIssued:
        return { badge: 'badge-green', dot: 'dot-green' };

      case this.APPLICATION_STATUS_ENUM.RequestClosedPaymentInvoiceExpired:
        return { badge: 'badge-gray', dot: 'dot-gray' };

      case this.APPLICATION_STATUS_ENUM.RequestRejected:
        return { badge: 'badge-red', dot: 'dot-red' };

      case this.APPLICATION_STATUS_ENUM.Draft:
      default:
        return { badge: 'badge-gray', dot: 'dot-gray' };
    }
  }

  override resetSearch(isStoredProcedure?: boolean, filterModel?: VisaFilter | undefined): void {
    this.filterModel = new VisaFilter();
    super.resetSearch(isStoredProcedure, this.filterModel);
  }

  override onPageChange(event: PaginatorState, isStoredProcedure?: boolean): void {
    super.onPageChange(event, isStoredProcedure, 'creationDate');
  }

  reloadResolver() {
    super.search();
  }

  canremoveunvisible(statusId: number): boolean {
    return statusId === STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS;
  }

  openRequest(request: any) {
    this.router.navigate(['/visa-list-details', request.requestNumber]);
  }

  // gotToHomeRoute() {
  //   this.router.navigate([this.nav.gotToHomeRoute()]);
  // }

  makeRequestUnVisibled(request: any) {
    request.visible = false;
    this.service.update(request).subscribe({
      next: (res: any) => {
        this.search();
      },
    });
  }

  getlookupPropName() {
    return this.translateService.currentLang === 'en' ? 'name' : 'nameAr';
  }

  getStatusPropName() {
    return this.translateService.currentLang === 'en' ? 'nameEn' : 'nameAr';
  }

  getResponsibleUserPropName() {
    return this.translateService.currentLang === 'en' ? 'fullNameEn' : 'fullNameAr';
  }

  searchData() {
    this.search();
  }

  //#region lookups
  loadStatusOptions() {
    const statusIds = [
      APPLICATION_STATUS_ENUM.Draft,
      APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements,
      APPLICATION_STATUS_ENUM.LicenseIssued,
      APPLICATION_STATUS_ENUM.UnderProcessing,
      APPLICATION_STATUS_ENUM.RequestClosedPaymentInvoiceExpired,
      APPLICATION_STATUS_ENUM.PendingInvoicePayment,
      APPLICATION_STATUS_ENUM.RequestRejected,
      APPLICATION_STATUS_ENUM.RequestCancelled,
    ];

    this.Splitedbycomma.getStatusOptions(statusIds).subscribe({
      next: (options) => {
        this.statusCache = options;
        this.rebuildStatusOptions();
      },
    });
  }

  private rebuildStatusOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.statusOptions = this.statusCache.map((o) => ({
      label: isArabic ? (o.nameAr ?? '') : (o.nameEn ?? ''),
      value: o.id,
    }));
  }

  loadProcessOptions() {
    this.enumService.getProcessOptions().subscribe({
      next: (list) => {
        this.processCache = list;
        this.rebuildProcessOptions();
      },
    });
  }

  private rebuildProcessOptions() {
    const isArabic = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;

    this.processOptions = this.processCache.map((item) => ({
      label: isArabic ? (item.nameAr ?? '') : (item.name ?? ''),
      value: item.id,
    }));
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
  //#endregion

  getActionsForItem(item: any): MenuItem[] {
    const actions: MenuItem[] = [];
    const cacheKey = `${item.applicationNumber}_${item.fkServiceId}`;
    if (this.actionsCache.has(cacheKey)) {
      return this.actionsCache.get(cacheKey)!;
    }
    actions.push({
      label: this.translateService.instant('MY_ORDERS.ACTIONS.VIEW_REQUEST'),
      command: this.detailsRoute(item),
      disabled: false,
    });

    if (this.shouldShowContinueAction(item)) {
      actions.push({
        label: this.translateService.instant('MY_ORDERS.ACTIONS.CONTINUE'),
        command: this.continueRoute(item),
        disabled: false,
      });
    }

    this.actionsCache.set(cacheKey, actions);

    return actions;
  }

  detailsRoute(item: any) {
    return () => {
      this.router.navigate(['/visa-details', item.fkServiceId, item.requestNumber]);
    };
  }

  continueRoute(item: any): () => void {
    return () => {
      this.router.navigate(['/visa', item.fkServiceId, 'update', item.requestNumber]);
    };
  }

  private shouldShowContinueAction(item: any): boolean {
    // Show continue action only if status is LicenseIssued
    return item.fkStatusId === this.APPLICATION_STATUS_ENUM.PendingCompletionOfRequirements;
  }
}
