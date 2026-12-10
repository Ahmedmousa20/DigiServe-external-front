import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TabsModule } from 'primeng/tabs';
import { DecisionLogTabComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-log-tab/decision-log-tab.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AlertService } from '@core/services/shared/alert.service';
import { ActivatedRoute } from '@angular/router';

import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { VisaService } from '@core/services/features/visa/visa-service';
import { DecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import {
  requestInfo,
  RequestInfoComponent,
} from '@features/pages/meeting/meeting/request-info/request-info.component';
@Component({
  selector: 'app-visa-details',
  standalone: true,
  imports: [
    BreadcrumbModule,
    AccordionModule,
    TabsModule,
    DecisionLogTabComponent,
    RequestInfoComponent,
    DateComponent,
    TranslatePipe,
    ActionButtonsComponent,
DecisionAndAgreementComponent  ],
  templateUrl: './visa-details.component.html',
})
export class VisaDetailsComponent {
  tabValue: string = '0';

  //#region injects
  service = inject(VisaService);
  alertService = inject(AlertService);
  activatedRoute = inject(ActivatedRoute);
  translateService = inject(TranslateService);
  //#endregion

  //#region variables
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  visaData: any | undefined;
  userProfile: any;
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  //#endregion

  ngOnInit() {
    this.visaData = this.activatedRoute.snapshot.data['data'];
    console.log(this.visaData);
    this.items = [{ label: this.translateService.instant('COMMON.HOME') }];
    this.home = {
      label: this.translateService.instant('COMMON.HOME'),
      icon: 'pi pi-home',
      routerLink: '/admin-home',
    };

    this.userProfile = this.visaData?.creationUser;

    this.actionButtonsConfig = {
      backRoute: '/my-orders',
      requestItem: {
        fkServiceId: this.visaData?.applicationInbox?.fkServiceId || undefined,
        requestNumber: this.visaData?.applicationInbox?.requestNumber || undefined,
        applicationNumber: this.visaData?.applicationInbox?.applicationNumber,
        fkStatusId: this.visaData?.applicationInbox?.fkStatusId || undefined,
        dueDateGregorian: this.visaData?.applicationInbox?.dueDateGregorian,
      },
    };
  }

  get requestInfo(): requestInfo {
    return {
      applicationNumber: this.visaData?.inbox?.applicationNumber ?? '—',
      requestNumber: this.visaData?.inbox?.requestNumber,
      serviceNameAr: this.visaData?.inbox?.serviceNameAr ?? '—',
      serviceNameEn: this.visaData?.inbox?.serviceNameEn ?? '—',
      userFullNameAr: this.visaData?.visaAttestationReadModel?.creationUser?.fullNameAr ?? '—',
      userFullNameEn: this.visaData?.visaAttestationReadModel?.creationUser?.fullNameEn ?? '—',
      statusNameAr: this.visaData?.visaAttestationReadModel?.statusAr ?? '—',
      statusNameEn: this.visaData?.visaAttestationReadModel?.statusEn ?? '—',
      inboxCreationDate: this.visaData?.inbox?.creationDate ?? '—',
      employeeNameAr: this.visaData?.inbox?.employeeNameAr ?? '_',
      employeeNameEn: this.visaData?.inbox?.employeeNameEn ?? '_',
      applicationInbox: this.visaData?.inbox,
      fkStatusId: this.visaData?.inbox?.fkStatusId,
      serviceFees: SERVICE_FEES_ENUM.COMMERCIAL, // adjust if there is a specific enum for Visa
      licenseDocId: this.visaData?.inbox?.licenseDocId,
      licenseDocIdEn: this.visaData?.inbox?.licenseDocIdEn,
      entityAr: this.visaData?.inbox?.entityAr,
      entityEn: this.visaData?.inbox?.entityEn,
      serviceId: this.visaData?.inbox?.fkServiceId,
      islocal: false,
      isChangeModifcationDate: false,
      isChangeModifcationPlace: false,
      processId: this.visaData?.inbox?.processId,
    };
  }

  onActionPerformed(event: { action: string; item?: any }): void {
    // Handle specific actions if needed
  }
}
