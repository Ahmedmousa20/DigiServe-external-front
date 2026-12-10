import { UserDeatilsModalComponent } from '@features/pages/meeting/shared-meeting-component/user-deatils-modal/user-deatils-modal.component';
import { LanguageService } from '@core/services/shared/language.service';
import { convertDate, resolveStatusStyle } from '@core/utils/general-helper';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CancellationBaseRequest } from '@shared/models/Services/Cancellation/ReadModels/cancellation-base-request';
import { CancellationReadModel } from '@shared/models/Services/Cancellation/ReadModels/cancellation-read-model';
import { EmployeeCancellationReadModel } from '@shared/models/Services/Cancellation/ReadModels/employee-cancellation-read-model';
import { MenuItem, PrimeTemplate } from 'primeng/api';
import { AccordionContent, AccordionHeader, AccordionPanel, Accordion } from 'primeng/accordion';
import { Tab, TabPanel, TabPanels, TabList, Tabs } from 'primeng/tabs';
import { FileUploadComponent } from '@shared/file-upload';
import { Select } from 'primeng/select';
import { CommonModule, DatePipe } from '@angular/common';
import { Breadcrumb } from 'primeng/breadcrumb';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';
import { DecisionLogTabComponent } from '@features/pages/exhibition/shared-exhibtion-component/decision-log-tab/decision-log-tab.component';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
@Component({
  selector: 'app-internship-cancellation-preview',
  standalone: true,
  imports: [
    TranslateModule,
    AccordionContent,
    AccordionHeader,
    AccordionPanel,
    Tab,
    TabPanel,
    Accordion,
    TabPanels,
    TabList,
    Tabs,
    FileUploadComponent,
    DatePipe,
    Breadcrumb,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    PrimeTemplate,
    RouterLink,
    DecisionLogTabComponent,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './internship-cancellation-preview.component.html',
  styleUrls: ['./internship-cancellation-preview.component.scss'],
})
export class InternshipCancellationPreviewComponent {
  // DI
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  readonly langService = inject(LanguageService);
  private readonly router = inject(Router);
  // UI State
  tabValue = '0';
  items!: MenuItem[];
  home!: MenuItem;
  isDecisionSectionVisible = true;

  // Data
  data!: EmployeeCancellationReadModel;
  cancellation!: CancellationReadModel;
  baseRequest!: CancellationBaseRequest;

  // Form
  workplanForm!: FormGroup;

  APPLICATION_STATUS_ENUM = APPLICATION_STATUS_ENUM;
  ngOnInit() {
    this.initBreadcrumb();
    this.loadFromResolver();
    this.initWorkplanForm();
  }

  private initBreadcrumb() {
    this.items = [{ label: 'COMMON.HOME', routerLink: '/' }, { label: 'CANCELLATION.PAGE_TITLE' }];

    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }

  private loadFromResolver() {
    this.data = this.route.snapshot.data['data'] as EmployeeCancellationReadModel;
    this.cancellation = (this.data as any).cancellationReadModel ?? (this.data as any).cancellation;
    this.baseRequest = (this.data as any).baseRequest ?? null;
    // Fallback support
    if (!this.cancellation && (this.data as any).cancellationReason !== undefined) {
      this.cancellation = this.data as any;
    }
    if (!this.baseRequest && (this.data as any).applicationNumber !== undefined) {
      this.baseRequest = this.data as any;
    }
  }

  private initWorkplanForm() {
    this.workplanForm = this.fb.group({
      attachementUrl: [this.cancellation?.attachementUrl ?? null],
    });
  }

  viewDetailsModal() {
    this.dialog.open(UserDeatilsModalComponent, {
      width: '100%',
      maxWidth: '1024px',
      data: {
        // NAME
        fullNameAr: this.cancellation?.applicantNameAr,
        fullNameEn: this.cancellation?.applicantName,

        // NATIONAL ID (shown in template as NATIONAL_ID)
        nationalId: this.cancellation?.applicantNationalId,

        // LOOKUPS (template expects objects for getArAndEnProprety)
        nationality: {
          lookupAr: this.cancellation?.applicantNationalityAr,
          lookupEn: this.cancellation?.applicantNationality,
        },
        gender: {
          lookupAr: this.cancellation?.applicantGenderAr,
          lookupEn: this.cancellation?.applicantGender,
        },
        educationLevel: {
          lookupAr: this.cancellation?.applicantEducationLevelAr,
          lookupEn: this.cancellation?.applicantEducationLevel,
        },
        region: {
          lookupAr: this.cancellation?.applicantRegionAr,
          lookupEn: this.cancellation?.applicantRegion,
        },
        city: {
          lookupAr: this.cancellation?.applicantCityAr,
          lookupEn: this.cancellation?.applicantCity,
        },

        // BIRTHDATE
        birthDate: this.cancellation?.applicantBirthDate
          ? new Date(this.cancellation.applicantBirthDate as any)
          : null,

        // CONTACT
        phoneNumber: this.cancellation?.applicantPhoneNumber,
        email: this.cancellation?.applicantEmail,
      },
    });
  }

  // viewNotesModal() {
  //   this.dialog.open(EditRequestNotesModalComponent as any, {
  //     width: '100%',
  //     maxWidth: '1024px',
  //   });
  // }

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
    if (this.cancellation?.parentRequestNumber) {
      this.router.navigate(['/internship-preview', this.cancellation.parentRequestNumber]);
    }
  }
  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getArAndEnProperty(item, baseProperty);
  }
}
