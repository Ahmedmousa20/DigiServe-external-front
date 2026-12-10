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
import { DecisionLogTabComponent } from '../../shared-meeting-component/decision-log-tab/decision-log-tab.component';
import { RequestInfoComponent } from '../../shared-meeting-component/request-info/request-info.component';
import { DecisionAndAgreementComponent } from '../../shared-meeting-component/decision-and-agreement/decision-and-agreement.component';
import { EventDataAccordionComponent } from '../../shared-meeting-component/event-data-accordion/event-data-accordion.component';
import { EventOwnerAccordionComponent } from '../../shared-meeting-component/event-owner-accordion/event-owner-accordion.component';
import { HostLocationAccordionComponent } from '../../shared-meeting-component/host-location-accordion/host-location-accordion.component';
import { SupportAttatchmentAccordionComponent } from '../../shared-meeting-component/support-attatchment-accordion/support-attatchment-accordion.component';

import { DatePipe } from '@angular/common';

import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@core/services/shared/language.service';
import { InternshipReadModel } from '@shared/models/features/internship/internship/internship-readmodel';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
//#endregion

@Component({
  selector: 'app-internship-preview',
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
  templateUrl: './internship-preview.component.html',
  styleUrl: './internship-preview.component.scss',
})
export class InternshipPreviewComponent {
  //#region Services & DI
  dialog = inject(MatDialog);
  route = inject(ActivatedRoute);
  langService = inject(LanguageService);
  router = inject(Router);
  nav = inject(DynamicNavigationService);
  translate = this.langService.translateService;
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
  attachments: any[] = [];
  internshipReadModel?: InternshipReadModel;

  // Simple action buttons configuration
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  //#endregion

  //#region Lifecycle & Overrides
  ngOnInit() {
    this.items = [{ label: 'breadcrumbs.home' }, { label: 'breadcrumbs.requestDetails' }];
    this.attendance = [{}];
    this.attachments = [];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.internshipReadModel = this.route.snapshot.data['preview'] as InternshipReadModel;
    this.internshipReadModel.meetingRequestCategoryAndAddressModel =
      this.internshipReadModel.internshipCategoryAndAddressModel;
    // Set up action buttons with internship data
    if (this.internshipReadModel?.applicationInboxRequest) {
      const inboxRequest = this.internshipReadModel.applicationInboxRequest;

      this.actionButtonsConfig = {
        backRoute: '/my-orders',
        requestItem: {
          fkServiceId: inboxRequest.fkServiceId || undefined,
          requestNumber: this.internshipReadModel?.requestNumber || undefined,
          applicationNumber: inboxRequest.applicationNumber,
          fkStatusId: inboxRequest.fkStatusId || undefined,
          dueDateGregorian:
            inboxRequest.dueDateGregorian ??
            this.internshipReadModel.meetingRequestCategoryAndAddressModel?.dueDateGregorian,
        },
      };
    }

    // Prepare attachments
    this.attachments = this.getAttachmentsList();
  }

  getAttachmentsList(): string[] {
    return this.internshipReadModel?.serviceAttachments?.urls ?? [];
  }
  //#endregion

  //#region Event Handlers
  /**
   * Handle action selection from the action buttons component
   */
  onActionPerformed(event: { action: string; item?: any }): void {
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
      (this.internshipReadModel?.meetingRequestCategoryAndAddressModel?.localAttendeesNumber || 0) +
      (this.internshipReadModel?.meetingRequestCategoryAndAddressModel
        ?.internationalAttendeesNumber || 0)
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
