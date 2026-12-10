// #region Imports
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';

import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';

import { MatDialog } from '@angular/material/dialog';

import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';

// Local components (dialogs / modals)

import { FileUploadComponent } from '@shared/file-upload';
import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';
import { LanguageService } from '@core/services/shared/language.service';
import { UserDeatilsModalComponent } from '../../../shared-meeting-component/user-deatils-modal/user-deatils-modal.component';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { EditRequestNotesModalComponent } from '@features/pages/exhibition/informative/Informative-Modification-preview/modals/edit-request-notes-modal/edit-request-notes-modal.component';
import { EditNameModalComponent } from '../../../shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { resolveStatusStyle } from '@core/utils/general-helper';
import { DecisionLogTabComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-log-tab/decision-log-tab.component';
import { ExhibitionModificationDecisionAndAgreementComponent } from '@features/pages/exhibition/shared-exhibtion-component/exhibition-modification-decision-and-agreement/exhibition-modification-decision-and-agreement.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { MeetingModificationTermsApprovalComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/meeting-modification-terms-approval/meeting-modification-terms-approval.component';
import { DateComponent } from '@features/pages/exhibition/order-data-shared/date/date.component';
import { ActionButtonsComponent, ActionButtonsConfig } from '@shared/components/action-buttons';
import { MeetingModificationTitleComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/meeting-modification-title/meeting-modification-title.component';
import { MeetingModificationEditReasonTypeComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/meeting-modification-edit-reason-type/meeting-modification-edit-reason-type.component';
import { MettingModificationDateComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/metting-modification-date/metting-modification-date.component';
import { MeetingModificationPlaceComponent } from '@features/pages/meting/meeting-modifications-shared-steps/meeting-modification-place-step/meeting-modification-place.component';
import { MettingModificationPlaceComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/metting-modification-place/metting-modification-place.component';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { ReturnedForModificationNotesComponent } from '@shared/returned-for-modification-notes/returned-for-modification-notes.component';
// #endregion

@Component({
  selector: 'app-licensing-officer-edit-request',
  standalone: true,
  imports: [
    // UI
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    TabsModule,
    SelectModule,
    DatePickerModule,
    InputTextModule,
    TranslateModule,
    // Forms
    FormsModule,
    ReactiveFormsModule,
    // Utilities
    CommonModule,
    DatePipe,
    // Shared components
    FileUploadComponent,
    DecisionLogTabComponent,
    ExhibitionModificationDecisionAndAgreementComponent,
    PillPaymentTabComponent,
    MeetingModificationTermsApprovalComponent,
    DateComponent,
    ActionButtonsComponent,
    MeetingModificationTitleComponent,
    MeetingModificationEditReasonTypeComponent,
    MettingModificationDateComponent,
    MeetingModificationPlaceComponent,
    MettingModificationPlaceComponent,
    ReturnedForModificationNotesComponent,
  ],
  templateUrl: './modification-preview.component.html',
  styleUrl: './modification-preview.component.scss',
})
export class ModificationPreviewComponent {
  // #region DI
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  paymentService = inject(SystemSettingsService);
  readonly langService = inject(LanguageService);
  // #endregion

  // #region UI State
  tabValue: string = '0';

  items: MenuItem[] | undefined;
  home: MenuItem | undefined;

  readonly dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  isDecisionSectionVisible: boolean = true;
  // #endregion

  // #region Data Models
  summary!: WorkshopModificationSummaryReadModel;
  summaryForm!: FormGroup;

  APPLICATION_STATUS_ENUM = APPLICATION_STATUS_ENUM;
  // #endregion

  applicationInbox: any = null;
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  serviceFees: number = 0;

  // #region Lifecycle
  ngOnInit() {
    this.initBreadcrumb();
    this.loadSummaryFromResolver();
    this.initForm();
    this.getPaymentFeesOfService();
  }
  // #endregion

  // #region Init Helpers
  private initBreadcrumb() {
    this.items = [{ label: 'COMMON.HOME' }, { label: 'WORKSHOP_MOD.PAGE_TITLE' }];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }

  private loadSummaryFromResolver() {
    this.summary = this.route.snapshot.data['list'] as WorkshopModificationSummaryReadModel;

    this.applicationInbox = this.summary?.modification?.applicationInbox ?? null;
  }

  private initForm() {
    this.summaryForm = this.fb.group(this.summary.buildForm().controls);
  }
  // #endregion

  viewDetailsModal(): void {
    const base = this.summary?.baseRequest;

    this.dialog.open(UserDeatilsModalComponent, {
      ...this.dialogSize,
      data: {
        // NAME
        fullNameAr: base?.applicantNameAr,
        fullNameEn: base?.applicantName,

        // NATIONAL ID (template shows it as NATIONAL_ID)
        nationalId: this.summary?.licenceNumber,

        // LOOKUPS (template expects objects for getArAndEnProprety)
        nationality: {
          lookupAr: base?.applicantNationalityAr,
          lookupEn: base?.applicantNationality,
        },
        gender: {
          lookupAr: base?.applicantGenderAr,
          lookupEn: base?.applicantGender,
        },
        educationLevel: {
          lookupAr: base?.applicantEducationLevelAr,
          lookupEn: base?.applicantEducationLevel,
        },
        region: {
          lookupAr: base?.regionAr,
          lookupEn: base?.region,
        },
        city: {
          lookupAr: base?.cityNameAr,
          lookupEn: base?.cityName,
        },

        // BIRTHDATE
        birthDate: base?.applicantBirthDate ? new Date(base.applicantBirthDate as any) : null,

        // CONTACT
        phoneNumber: base?.applicantPhoneNumber,
        email: base?.applicantEmail,
      },
    });
  }

  viewNotesModal() {
    const dialogRef = this.dialog.open(EditRequestNotesModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
    this.dialog.open(EditNameModalComponent as any, this.dialogSize);
  }
  // #endregion

  // #region Localization Helpers
  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getPropretyArAndEnDynamic(item, baseProperty);
  }
  // #endregion

  underProcessingStatuses: number[] = [
    this.APPLICATION_STATUS_ENUM.UnderProcessing,
    this.APPLICATION_STATUS_ENUM.PendingRequestSelection,
    this.APPLICATION_STATUS_ENUM.AwaitingResponsibleDecision,
    this.APPLICATION_STATUS_ENUM.AwaitingManagerDecision,
    this.APPLICATION_STATUS_ENUM.AwaitingGeneralManagerDecision,
    this.APPLICATION_STATUS_ENUM.ReturnedAfterCompletingRequirements,
    this.APPLICATION_STATUS_ENUM.AwaitingModification,
    this.APPLICATION_STATUS_ENUM.ReturnedAfterModification,
  ];

  getStatusStyle(statusId: number) {
    return resolveStatusStyle(statusId, this.APPLICATION_STATUS_ENUM, this.underProcessingStatuses);
  }

  navigateToOriginalWorkshop(): void {
    if (this.summary?.requestNumber) {
      this.router.navigate(['/workshop-preview-v1', this.summary.requestNumber]);
    }
  }
  onActionPerformed(event: { action: string; item?: any }): void {}

  getPaymentFeesOfService(): void {
    this.paymentService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.WORKSHOP, false).subscribe({
      next: (servicePrice) => {
        this.setServicePrice(servicePrice);
      },
      error: (error) => {
        console.error('Error loading service price', error);
      },
    });
  }

  setServicePrice(servicePrice: any) {
    debugger;
    if (this.summary?.modification?.isPlaceChanged) {
      this.serviceFees = this.serviceFees + servicePrice.modificatonLocation;
    }
    if (this.summary?.modification?.isDateChanged) {
      this.serviceFees = this.serviceFees + servicePrice.modificatonDate;
    }
    return 0;
  }
}
