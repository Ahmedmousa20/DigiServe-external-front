import { Component, inject, SimpleChanges, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { RequestsModificationAndRelatedRequestsTabComponent } from '../../shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { PillPaymentTabComponent } from '../../shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { TabsModule } from 'primeng/tabs';
import { RequestInfoComponent } from '../../shared-meeting-component/request-info/request-info.component';
import { DecisionAndAgreementComponent } from '../../shared-meeting-component/decision-and-agreement/decision-and-agreement.component';
import { EventDataAccordionComponent } from '../../shared-meeting-component/event-data-accordion/event-data-accordion.component';
import { EventOwnerAccordionComponent } from '../../shared-meeting-component/event-owner-accordion/event-owner-accordion.component';
import { HostLocationAccordionComponent } from '../../shared-meeting-component/host-location-accordion/host-location-accordion.component';
import { ActivatedRoute, Router } from '@angular/router';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { LanguageService } from '@core/services/shared/language.service';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { InternshipReadModel } from '@shared/models/features/internship/internship/internship-readmodel';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe, NgIf } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { AttachmentMultiFilePreviewComponent } from '@shared/components/shared-components/attachment-multi-file-preview/attachment-multi-file-preview.component';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
@Component({
  selector: 'app-training-course-preview',
  imports: [
    CommonModule,
    RouterModule,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    TranslateModule,
    ActionButtonsComponent,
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
    FileUploadComponent,
    ReactiveFormsModule,
    AttachmentMultiFilePreviewComponent,
    AttachmentOneFilePreviewComponent,
    NgIf,
  ],
  templateUrl: './training-course-preview.component.html',
  styleUrl: './training-course-preview.component.scss',
})
export class TrainingCoursePreviewComponent {
  dialog = inject(MatDialog);
  route = inject(ActivatedRoute);
  langService = inject(LanguageService);
  router = inject(Router);
  nav = inject(DynamicNavigationService);
  translate = this.langService.translateService;
  servicefees = SERVICE_FEES_ENUM.TRAINING_COURSE;
  serviceType = SERVICE_TYPE_ENUM.INTERNSHIP;
  //#endregion

  //#region Variables & Properties
  @ViewChild(ActionButtonsComponent) actionButtonsComponent!: ActionButtonsComponent;

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  tabValue: string = '0';
  items!: MenuItem[];
  home!: MenuItem;
  attendance: any[] = [];
  attachments: any[] = [];
  internshipReadModel?: InternshipReadModel;

  // Simple action buttons configuration
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  //#endregion
  private readonly fb = inject(FormBuilder);
  workplanForm: FormGroup = this.fb.group({
    attachementUrl: [null as string | null],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['ownerData']) {
      const tokenOrUrl =
        this.internshipReadModel?.organizationTechnicalVocationalInternshipDocId ?? null;

      this.workplanForm.patchValue({
        attachementUrl: tokenOrUrl,
      });
    }
  }
  //#region Lifecycle & Overrides
  ngOnInit() {
    this.items = [
      { label: 'COMMON.HOME', routerLink: '/' },
      { label: 'INTERNSHIP.breadcrumbs.requestDetails' },
    ];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.attendance = [{}];
    this.attachments = [];
    this.internshipReadModel = this.route.snapshot.data['preview'] as InternshipReadModel;
    this.internshipReadModel.meetingRequestCategoryAndAddressModel =
      this.internshipReadModel.internshipCategoryAndAddressModel;
    // this.internshipReadModel.applicationInboxRequest.statusNameAr = this.internshipReadModel.statusNameAr ?? '';
    // this.internshipReadModel.applicationInboxRequest.statusNameEn = this.internshipReadModel.statusNameEn ?? '';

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
            this.internshipReadModel?.meetingRequestCategoryAndAddressModel?.dueDateGregorian,
        },
      };
    }

    // Prepare attachments
    this.attachments = this.getAttachmentsList();

    const tokenOrUrl =
      this.internshipReadModel?.organizationTechnicalVocationalInternshipDocId ?? null;

    this.workplanForm.patchValue({
      attachementUrl: tokenOrUrl,
    });
  }

  get serviceAttachmentsList() {
    return [this.internshipReadModel?.serviceAttachments];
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

  getLocalizedArAndEn(item: any, baseProperty: string) {
    return this.langService.getLocalizedArAndEn(item, baseProperty);
  }
  getLocalizedValueArAndName(item: any, baseProperty: string) {
    return this.langService.getLocalizedValueArAndEn(item, baseProperty);
  }

}
