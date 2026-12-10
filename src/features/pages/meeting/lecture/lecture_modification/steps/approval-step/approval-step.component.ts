import { CommonModule } from '@angular/common';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { LectureModificationDetails } from '@shared/models/features/Lecture/modification/lecture.modification.details';
import { LectureDetails } from '@shared/models/features/Lecture/lectureDetails';
import { TermsConditionsModalService } from '@shared/services/terms-conditions-modal.service';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';

@Component({
  selector: 'app-approval-step',
  imports: [TranslateModule, ReactiveFormsModule, CommonModule],
  templateUrl: './approval-step.component.html',
  styleUrl: './approval-step.component.scss',
})
export class ApprovalStepComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);
  private termsModalService = inject(TermsConditionsModalService);

  isUpdate: boolean = false;
  LectureModificationDetails!: LectureModificationDetails;
  lectureDetails!: LectureDetails;
  financialAmount = 0;
  commercialModifiedInputs: any;

  ngOnInit(): void {
    debugger;
    this.lectureDetails = this.route.snapshot.data['lectureDetailsAndLookups']
      .baseLectureDetails as LectureDetails;
    this.isUpdate = this.route.snapshot.routeConfig?.path?.includes('update') ?? false;
    if (this.isUpdate) {
      this.LectureModificationDetails = this.route.snapshot.data['lectureDetailsAndLookups']
        .lectureModificationDetails as LectureModificationDetails;

      this.patchForm();
    }
    this.loadSummaryData();
    this.calculateFinalFeesOfModification();
  }
  patchForm() {
    this.form.patchValue({
      financialFeesApproval: this.LectureModificationDetails.financialFeesApproval,
      informationCorrectApproval: this.LectureModificationDetails.informationCorrectApproval,
      conditionsAndTermsApproval: this.LectureModificationDetails.conditionsAndTermsApproval,
    });
  }
  form!: FormGroup;
  stepper!: StepperApi;
  transelateNameArAndEn(item: any, name: string): string {
    return this.languageService.getLocalizedArAndEn(item, name);
  }
  openTermsAndConditions(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.termsModalService.openTermsModal().subscribe((result) => {
      // Set form value directly to the modal result (true if accepted, false/undefined if cancelled)
      this.form.get('conditionsAndTermsApproval')?.setValue(!!result);
    });
  }

   loadSummaryData(): void {
      this.commercialModifiedInputs = this.stepper?.valueOf('requestEditDataAndPlaceModel');
      console.log(this.commercialModifiedInputs);
      
      console.log(this.commercialModifiedInputs);
    }
 
    calculateFinalFeesOfModification() {
      this.financialAmount =
        (this.commercialModifiedInputs.pachedDate ? PaymentSalaryServicesEnum.COMMERCIAL_MODIFICATION_DATE : 0) +
        (this.commercialModifiedInputs.pachedPlace ? PaymentSalaryServicesEnum.COMMERCIAL_MODIFICATION_PLACE : 0);
    }
}
