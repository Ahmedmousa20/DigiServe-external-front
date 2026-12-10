import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { Textarea } from 'primeng/textarea';
import { ValidationMessagesComponent } from "@shared/validation-message/validation-message.component";
import { ActivatedRoute } from '@angular/router';
import { GatheringModificationDetails } from '@shared/models/features/gathering/Modification/gatheringModification-details';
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
  GatheringModificationDetails!: GatheringModificationDetails;
  form!: FormGroup;
  stepper!: StepperApi;
  ngOnInit(): void {
    this.isUpdate = this.route.snapshot.routeConfig?.path?.includes('update') ?? false;
    if(this.isUpdate){

      this.GatheringModificationDetails = this.route.snapshot.data['gatheringDetailsAndLookups'].gatheringModificationDetails as GatheringModificationDetails;
      this.patchForm();
    }
  }
  patchForm() {
    this.form.patchValue(
      {
        editReason: this.GatheringModificationDetails.editReason,
        note: this.GatheringModificationDetails.note
      }
    );
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
}
