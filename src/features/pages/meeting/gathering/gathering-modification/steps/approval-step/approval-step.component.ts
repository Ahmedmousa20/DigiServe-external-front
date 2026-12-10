import { CommonModule } from '@angular/common';
import { LanguageService } from '@/services/shared/language.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { GatheringModificationDetails } from '@shared/models/features/gathering/Modification/gatheringModification-details';
import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';
@Component({
  selector: 'app-approval-step',
  imports: [TranslatePipe,ReactiveFormsModule,CommonModule],
  templateUrl: './approval-step.component.html',
  styleUrl: './approval-step.component.scss'
})
export class ApprovalStepComponent implements OnInit, FormWizardStepComponent {
      private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  isUpdate:boolean = false;
  GatheringModificationDetails!: GatheringModificationDetails;
    gatheringDetails!: GatheringDetails;

  ngOnInit(): void {
    this.gatheringDetails = this.route.snapshot.data['gatheringDetailsAndLookups'].baseGatheringDetails as GatheringDetails;
        this.isUpdate = this.route.snapshot.routeConfig?.path?.includes('update') ?? false;
        if(this.isUpdate){

      this.GatheringModificationDetails = this.route.snapshot.data['gatheringDetailsAndLookups'].gatheringModificationDetails as GatheringModificationDetails;



          this.patchForm();
        }
              }
    patchForm() {
    this.form.patchValue(
      {
        financialFeesApproval: this.GatheringModificationDetails.financialFeesApproval,
        informationCorrectApproval: this.GatheringModificationDetails.informationCorrectApproval,
        conditionsAndTermsApproval: this.GatheringModificationDetails.conditionsAndTermsApproval
      }
    );
  }
  form!: FormGroup;
  stepper!: StepperApi;
   transelateNameArAndEn(item: any, name: string): string {

    return this.languageService.getLocalizedArAndEn(item, name);
  }
}
