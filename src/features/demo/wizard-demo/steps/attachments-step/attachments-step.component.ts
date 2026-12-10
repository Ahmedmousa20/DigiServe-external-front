//#region Imports
import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '../../../../../shared/components/stepper';
import { AttachmentsModel } from '../../models/attachments.model';
//#endregion

@Component({
  selector: 'app-attachments-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './attachments-step.component.html',
  styleUrls: ['./attachments-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttachmentsStepComponent implements FormWizardStepComponent, OnInit {
  //#region Injected
  stepper!: StepperApi;
  //#endregion

  //#region Model-driven form
  private attachmentsModel = inject(AttachmentsModel);
  form!: FormGroup;
  //#endregion

  ngOnInit() {
    // Form will be automatically built by the stepper using the model
    if (!this.form) {
      this.form = this.attachmentsModel.buildForm();
    }
  }

  //#region Hooks
  onShown() {
    // Could prefill from previous steps if needed:
    // const name = this.stepper.valueOf<{ name?: string }>('profile')?.name;
  }

  beforeNext() {
    // Update model with current form data
    this.attachmentsModel.updateData(this.form.value);
    
    // Optionally save as draft
    this.attachmentsModel.saveDraft().subscribe({
      next: (result) => console.log('Attachments draft saved:', result),
      error: (error) => console.error('Failed to save attachments draft:', error)
    });
    
    return true;
  }
  //#endregion
}