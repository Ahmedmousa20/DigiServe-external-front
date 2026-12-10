import { CommonModule } from '@angular/common';
import { LanguageService } from '@core/services/shared/language.service';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { InternshipModificationDetails } from '@shared/models/features/internship/Modification/internshipModification-details';
import { InternshipDetails } from '@shared/models/features/internship/internship-details';
import { TermsConditionsModalService } from '@shared/services/terms-conditions-modal.service';
import { InternshipModificationService } from '@core/services/internship/Modification/internship-modification.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-approval-step',
  imports: [TranslateModule, ReactiveFormsModule, CommonModule],
  templateUrl: './approval-step.component.html',
  styleUrl: './approval-step.component.scss'
})
export class ApprovalStepComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);
  private internshipModificationService = inject(InternshipModificationService);
  private cd = inject(ChangeDetectorRef);

  isUpdate: boolean = false;
  isDraft = false;
  InternshipModificationDetails!: InternshipModificationDetails;
  internshipDetails!: InternshipDetails;
  financialAmount: number = 0;

  form!: FormGroup;
  stepper!: StepperApi;

  constructor(
    private termsModalService: TermsConditionsModalService
  ) { }

  ngOnInit(): void {
    const routeData = this.route.snapshot.data['internshipDetailsAndLookups'];
    this.internshipDetails = routeData?.baseInternshipDetails as InternshipDetails;

    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isDraft = path.includes('draft');
    this.isUpdate = path.includes('update') || this.isDraft;

    console.log('[ApprovalStep] Init:', { isUpdate: this.isUpdate, isDraft: this.isDraft, path });

    if (this.isUpdate) {
      this.InternshipModificationDetails = routeData?.internshipModificationDetails as InternshipModificationDetails;

      if (!this.internshipDetails && this.InternshipModificationDetails) {
        this.getBaseInternshipDetails();
      }

      if (this.InternshipModificationDetails) {
        console.log('[ApprovalStep] Modification details loaded:', this.InternshipModificationDetails);
        this.patchForm();
      } else {
        console.warn('[ApprovalStep] No modification details found in route data');
      }
    }
  }

  onShown(): void {
    this.calculateFees();
  }

  calculateFees(): void {
    const step1Value = this.stepper.valueOf<any>('requestEditDataAndPlaceModel');
    const isDateChanged = !!step1Value?.isDateChanged;
    const isPlaceChanged = !!step1Value?.modifyLocation;

    this.financialAmount =
      (isDateChanged ? SERVICE_FEES_ENUM.DATE_CHNAGE : 0) +
      (isPlaceChanged ? SERVICE_FEES_ENUM.PLACE_CHNAGE : 0);

    console.log('[ApprovalStep] Calculated fees:', {
      isDateChanged,
      isPlaceChanged,
      financialAmount: this.financialAmount
    });
  }

  getBaseInternshipDetails() {
    const baseId = this.InternshipModificationDetails?.meetingRequestModificationGeneralDataModel?.fkParentId
      ?? this.InternshipModificationDetails?.fkParentId
      ?? this.InternshipModificationDetails?.fkInternshipId;

    if (!baseId) {
      console.warn('[ApprovalStep] No baseId found for loading base internship');
      return;
    }

    console.log('[ApprovalStep] Loading base internship with ID:', baseId);

    const m = new InternshipDetails();
    const req = this.internshipModificationService
      .getPagedBuilder<InternshipDetails>()
      .selectAll(m)
      .filter('id', '=', baseId.toString())
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
      .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .include('Halls', ['fkHallId'])
      .build();

    this.internshipModificationService.executePaged(req).subscribe({
      next: (res: any) => {
        const paged = res.data ?? res;
        if (paged.items?.length > 0) {
          this.internshipDetails = paged.items[0];
          console.log('[ApprovalStep] Loaded base internship:', this.internshipDetails);
          this.cd.detectChanges();
        }
      },
      error: (err) => {
        console.error('[ApprovalStep] Error loading base internship:', err);
      }
    });
  }

  patchForm() {
    if (!this.InternshipModificationDetails) {
      console.warn('[ApprovalStep] Cannot patch - no modification details');
      return;
    }

    // Try to get values from different possible locations
    // For draft mode, data might be in meetingRequestApprovalModel
    // For update mode, data might be directly on the details object
    let financialFeesApproval: boolean | null = null;
    let informationCorrectApproval: boolean | null = null;
    let conditionsAndTermsApproval: boolean | null = null;

    // Check nested structure first (draft mode typically uses this)
    const approvalModel = (this.InternshipModificationDetails as any).meetingRequestApprovalModel
      || (this.InternshipModificationDetails as any).MeetingRequestApprovalModel;

    if (approvalModel) {
      financialFeesApproval = approvalModel.financialFeesApproval ?? approvalModel.FinancialFeesApproval ?? null;
      informationCorrectApproval = approvalModel.informationCorrectApproval ?? approvalModel.InformationCorrectApproval ?? null;
      conditionsAndTermsApproval = approvalModel.conditionsAndTermsApproval ?? approvalModel.ConditionsAndTermsApproval ?? null;
      console.log('[ApprovalStep] Using nested approval model:', {
        financialFeesApproval,
        informationCorrectApproval,
        conditionsAndTermsApproval
      });
    }

    // Fallback to direct properties
    if (financialFeesApproval === null) {
      financialFeesApproval = this.InternshipModificationDetails.financialFeesApproval ?? null;
    }
    if (informationCorrectApproval === null) {
      informationCorrectApproval = this.InternshipModificationDetails.informationCorrectApproval ?? null;
    }
    if (conditionsAndTermsApproval === null) {
      conditionsAndTermsApproval = this.InternshipModificationDetails.conditionsAndTermsApproval ?? null;
    }

    console.log('[ApprovalStep] Final values to patch:', {
      financialFeesApproval,
      informationCorrectApproval,
      conditionsAndTermsApproval
    });

    this.form.patchValue({
      financialFeesApproval: financialFeesApproval,
      informationCorrectApproval: informationCorrectApproval,
      conditionsAndTermsApproval: conditionsAndTermsApproval
    });
  }

  transelateNameArAndEn(item: any, name: string): string {
    return this.languageService.getLocalizedArAndEn(item, name);
  }

  openTermsAndConditions(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.termsModalService.openTermsModal().subscribe(result => {
      // Set form value directly to the modal result (true if accepted, false/undefined if cancelled)
      this.form.get('conditionsAndTermsApproval')?.setValue(!!result);
    });
  }
}
