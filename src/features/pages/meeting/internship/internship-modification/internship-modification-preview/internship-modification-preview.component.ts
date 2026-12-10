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
import { InternshipModificationSummaryReadModel } from '@shared/models/Services/internship/modification/readModels/internshipModificationSummaryReadModel';
import { LanguageService } from '@core/services/shared/language.service';
import { UserDeatilsModalComponent } from '../../../shared-meeting-component/user-deatils-modal/user-deatils-modal.component';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { EditRequestNotesModalComponent } from '@features/pages/exhibition/informative/Informative-Modification-preview/modals/edit-request-notes-modal/edit-request-notes-modal.component';
import { EditNameModalComponent } from '../../../shared-meeting-component/edit-name-modal/edit-name-modal.component';
import { resolveStatusStyle } from '@core/utils/general-helper';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { DecisionAndAgreementComponent } from '@features/pages/meeting/shared-meeting-component/decision-and-agreement/decision-and-agreement.component';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { ActionButtonsConfig, ActionButtonsComponent } from '@shared/components/action-buttons';
import { MeetingModificationTermsApprovalComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/meeting-modification-terms-approval/meeting-modification-terms-approval.component';
import { MeetingModificationTitleComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/meeting-modification-title/meeting-modification-title.component';
import { MeetingModificationEditReasonTypeComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/meeting-modification-edit-reason-type/meeting-modification-edit-reason-type.component';
import { MettingModificationDateComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/metting-modification-date/metting-modification-date.component';
import { MettingModificationPlaceComponent } from '@features/pages/meeting/shared-meeting-component/modification-preview-accordions/metting-modification-place/metting-modification-place.component';
import { PillPaymentTabComponent } from '@features/pages/exhibition/non-profit-exhibition/pill-payment-tab/pill-payment-tab.component';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { ReturnedForModificationNotesComponent } from '@shared/returned-for-modification-notes/returned-for-modification-notes.component';
// #endregion

@Component({
  selector: 'app-internship-modification-preview',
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
    DecisionLogTabComponent,
    // Forms
    FormsModule,
    ReactiveFormsModule,
    DecisionAndAgreementComponent,
    // Dialogs / Modals
    // Services
    // Data Models
    // Utilities
    CommonModule,
    DatePipe,
    AttachmentOneFilePreviewComponent,
    // Shared components
    FileUploadComponent,
    ActionButtonsComponent,
    MeetingModificationTermsApprovalComponent,
    MeetingModificationTitleComponent,
    MeetingModificationEditReasonTypeComponent,
    MettingModificationDateComponent,
    MettingModificationPlaceComponent,
    PillPaymentTabComponent,
    ReturnedForModificationNotesComponent,
  ],
  templateUrl: './internship-modification-preview.component.html',
  styleUrl: './internship-modification-preview.component.scss',
})
export class InternshipModificationPreviewComponent {
  // #region DI
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  readonly langService = inject(LanguageService);
  paymentService = inject(SystemSettingsService);
  // #endregion

  // #region UI State
  tabValue: string = '0';

  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  serviceFees: number = 0;

  readonly dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  isDecisionSectionVisible: boolean = true;

  // #endregion
  private readonly attachmentsForm = inject(FormBuilder);
  workplanForm: FormGroup = this.attachmentsForm.group({
    attachementUrl: [null as string | null],
  });
  // #region Data Models
  summary!: InternshipModificationSummaryReadModel;
  summaryForm!: FormGroup;

  APPLICATION_STATUS_ENUM = APPLICATION_STATUS_ENUM;
  // #endregion

  applicationInbox: any = null;
  actionButtonsConfig: ActionButtonsConfig = {
    backRoute: '/my-orders',
  };
  // #region Lifecycle
  ngOnInit() {
    this.initBreadcrumb();
    this.loadSummaryFromResolver();
    this.initForm();
    const bookingAttachmentDocId = this.summary?.modification?.bookingAttachmentDocId ?? null;
    const generalEventPlanDocId = this.summary?.modification?.generalEventPlanDocId ?? null;
    this.workplanForm.patchValue({
      bookingAttachmentDocIdAttachementUrl: bookingAttachmentDocId,
      generalEventPlanDocIdAttachementUrl: generalEventPlanDocId,
    });

    this.getPaymentFeesOfService();
  }
  // #endregion

  // #region Init Helpers
  private initBreadcrumb() {
    this.items = [{ label: 'COMMON.HOME' }, { label: 'INTERNSHIP.DETAILS_TITLE' }];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }

  private loadSummaryFromResolver() {
    this.summary = this.route.snapshot.data['list'] as InternshipModificationSummaryReadModel;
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

  navigateToOriginalInternship(): void {
    if (this.summary?.requestNumber) {
      this.router.navigate(['/internship-preview-v1', this.summary.requestNumber]);
    }
  }

  isCurrentLanguageEn() {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }

  translate(item: any, field: string) {
    return this.langService.getPropretyArAndEnDynamic(item, field);
  }

  onActionPerformed(event: { action: string; item?: any }): void {}

  getPaymentFeesOfService(): void {
    this.paymentService.getServicePriceByServiceId(SERVICE_TYPE_ENUM.INTERNSHIP, false).subscribe({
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
