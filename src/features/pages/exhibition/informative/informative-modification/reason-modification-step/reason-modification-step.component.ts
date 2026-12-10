import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  FormWizardStepComponent,
  GuardResult,
  StepperApi,
  WizardStepComponent,
} from '@shared/components/stepper';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';

@Component({
  selector: 'app-reason-modification-step',
  imports: [
    CommonModule, // ✅ Add this!
    ReactiveFormsModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './reason-modification-step.component.html',
  styleUrl: './reason-modification-step.component.scss',
})
export class ReasonModificationStepComponent implements WizardStepComponent {
  form!: FormGroup;

  get editReasonControl(): FormControl {
    return this.form.get('editReason') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    public model: InformativeModification
  ) {}
  declare stepper: StepperApi;

  isValid?(): GuardResult {
    throw new Error('Method not implemented.');
  }
}
