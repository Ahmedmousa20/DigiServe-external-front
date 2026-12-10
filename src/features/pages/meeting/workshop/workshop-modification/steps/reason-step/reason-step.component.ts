import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { Textarea } from 'primeng/textarea';
import { ValidationMessagesComponent } from "@shared/validation-message/validation-message.component";
import { ActivatedRoute } from '@angular/router';
import { WorkShopModificationDetails } from '@shared/models/features/workshop/Modification/workshopModification-details';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-reason-step',
  imports: [Textarea, ReactiveFormsModule, ValidationMessagesComponent,TranslateModule],
  templateUrl: './reason-step.component.html',
  styleUrl: './reason-step.component.scss'
})
export class ReasonStepComponent implements OnInit, FormWizardStepComponent {
    private route = inject(ActivatedRoute);

  isUpdate:boolean = false;
  WorkShopModificationDetails!: WorkShopModificationDetails;
  form!: FormGroup;
  stepper!: StepperApi;
  ngOnInit(): void {
    this.isUpdate = this.route.snapshot.routeConfig?.path?.includes('update') ?? false;
    if(this.isUpdate){

      this.WorkShopModificationDetails = this.route.snapshot.data['workshopDetailsAndLookups'].workshopModificationDetails as WorkShopModificationDetails;
      this.patchForm();
    }
  }
  patchForm() {
    this.form.patchValue(
      {
        editReason: this.WorkShopModificationDetails.editReason,
        note: this.WorkShopModificationDetails.note
      }
    );
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
}
