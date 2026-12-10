import { CommonModule } from '@angular/common';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { WorkShopModificationDetails } from '@shared/models/features/workshop/Modification/workshopModification-details';
import { WorkShopDetails } from '@shared/models/features/workshop/workshop-details';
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

  isUpdate: boolean = false;
  commercialModifiedInputs: any;
  financialAmount = 0;
  WorkShopModificationDetails!: WorkShopModificationDetails;
  workshopDetails!: WorkShopDetails;
  private termsModalService = inject(TermsConditionsModalService);

  ngOnInit(): void {
    this.workshopDetails = this.route.snapshot.data['workshopDetailsAndLookups']
    .baseWorkshopDetails as WorkShopDetails;
    this.isUpdate = this.route.snapshot.routeConfig?.path?.includes('update') ?? false;
    if (this.isUpdate) {
      this.WorkShopModificationDetails = this.route.snapshot.data['workshopDetailsAndLookups']
      .workshopModificationDetails as WorkShopModificationDetails;
      
      this.patchForm();
    }
    this.loadSummaryData();
  }
  patchForm() {
    this.form.patchValue({
      financialFeesApproval: this.WorkShopModificationDetails.financialFeesApproval,
      informationCorrectApproval: this.WorkShopModificationDetails.informationCorrectApproval,
      conditionsAndTermsApproval: this.WorkShopModificationDetails.conditionsAndTermsApproval,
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
  }
  calculateFinalFeesOfModification() {
    this.financialAmount =
      (this.commercialModifiedInputs.isDateChanged ? PaymentSalaryServicesEnum.COMMERCIAL_MODIFICATION_DATE : 0) +
      (this.commercialModifiedInputs.isPlaceChanged ? PaymentSalaryServicesEnum.COMMERCIAL_MODIFICATION_PLACE : 0);
  }
}
