import { Component, inject, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLinkWithHref } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { MatDialog } from '@angular/material/dialog';

import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { SelectModule } from 'primeng/select';

import { RequestsModificationAndRelatedRequestsTabComponent } from '../../shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { PillPaymentTabComponent } from '../../shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { RequestInfoComponent } from '../../shared-meeting-component/request-info/request-info.component';
import { DecisionAndAgreementComponent } from '../../shared-meeting-component/decision-and-agreement/decision-and-agreement.component';
import { EventDataAccordionComponent } from '../../shared-meeting-component/event-data-accordion/event-data-accordion.component';
import { EventOwnerAccordionComponent } from '../../shared-meeting-component/event-owner-accordion/event-owner-accordion.component';
import { HostLocationAccordionComponent } from '../../shared-meeting-component/host-location-accordion/host-location-accordion.component';
import { SupportAttatchmentAccordionComponent } from '../../shared-meeting-component/support-attatchment-accordion/support-attatchment-accordion.component';

import { DatePipe } from '@angular/common';

import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@core/services/shared/language.service';
import { WorkshopReadModel } from '@shared/models/features/workshop/workhop/workshop-readmodel';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { LectureReadModel } from '@shared/models/features/Lecture/lecture-readmodel';
import { convertDate } from '@core/utils/general-helper';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
//#endregion

@Component({
  selector: 'app-lecture-preview',
  standalone: true,
  imports: [
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    DatePipe,
    RequestsModificationAndRelatedRequestsTabComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    TabsModule,
    RequestInfoComponent,
    DecisionAndAgreementComponent,
    EventDataAccordionComponent,
    EventOwnerAccordionComponent,
    HostLocationAccordionComponent,
    SupportAttatchmentAccordionComponent,
    TranslateModule,
    RouterLinkWithHref,
    ActionButtonsComponent,
  ],
  templateUrl: './lecture-preview.component.html',
  styleUrl: './lecture-preview.component.scss',
})
export class LecturePreviewComponent {
  //#region Services & DI
  dialog = inject(MatDialog);
  route = inject(ActivatedRoute);
  langService = inject(LanguageService);
  router = inject(Router);
  nav = inject(DynamicNavigationService);
  translate = this.langService.translateService;
  getPropretyArAndEnDynamic = this.langService.getPropretyArAndEnDynamic;
  serviceType = SERVICE_TYPE_ENUM.LECTURE;

  //#endregion

  //#region Variables & Properties
  @ViewChild(ActionButtonsComponent) actionButtonsComponent!: ActionButtonsComponent;

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  tabValue: string = '0';
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  attendance: any[] = [];
  lectureReadModel?: LectureReadModel;
  workshopReadModel?: WorkshopReadModel;
  servicefees = SERVICE_FEES_ENUM.LECTURE;
  // Simple action buttons configuration
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  //#endregion
  issueDateGregorian?: string;
  issueDateHigri?: string;

  dueDateGregorian?: string;
  dueDateHigri?: string;
  //#region Lifecycle & Overrides
  ngOnInit() {
    this.items = [{ label: 'breadcrumbs.home' }, { label: 'breadcrumbs.requestDetails' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.lectureReadModel = this.route.snapshot.data['lectureDetails'].lecture as LectureReadModel;

    this.issueDateGregorian =
      this.lectureReadModel?.meetingRequestCategoryAndAddressModel?.issueDateGregorian;
    if (this.issueDateGregorian) {
      this.issueDateHigri = convertDate(this.issueDateGregorian, 'g', 'h');
    }

    this.dueDateGregorian =
      this.lectureReadModel?.meetingRequestCategoryAndAddressModel?.dueDateGregorian;
    if (this.dueDateGregorian) {
      this.dueDateHigri = convertDate(this.dueDateGregorian, 'g', 'h');
    }

    // Set up action buttons with workshop data
    if (this.lectureReadModel?.applicationInboxRequest) {
      const inboxRequest = this.lectureReadModel.applicationInboxRequest;

      this.actionButtonsConfig = {
        backRoute: '/my-orders',
        requestItem: {
          fkServiceId: inboxRequest.fkServiceId || undefined,
          requestNumber: this.lectureReadModel.requestNumber || undefined,
          applicationNumber: inboxRequest.applicationNumber,
          fkStatusId: inboxRequest.fkStatusId || undefined,
          dueDateGregorian:
            inboxRequest.dueDateGregorian ??
            this.lectureReadModel.meetingRequestCategoryAndAddressModel?.dueDateGregorian,
        },
      };
    }

    console.log('lectureReadModel', this.lectureReadModel);
  }
  //#endregion

  //#region Event Handlers
  /**
   * Handle action selection from the action buttons component
   */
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
  //#endregion

  //#region Helpers & Utilities
  totalAttendees(): number {
    return (
      (this.lectureReadModel?.meetingRequestCategoryAndAddressModel?.localAttendeesNumber || 0) +
      (this.lectureReadModel?.meetingRequestCategoryAndAddressModel?.internationalAttendeesNumber ||
        0)
    );
  }

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getLocalizedValueArAndEn(item, baseProperty);
  }

  getLocalizedArAndEn(item: any, baseProperty: string) {
    return this.langService.getLocalizedArAndEn(item, baseProperty);
  }
  //#endregion
}
