//#region Imports
import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '../../../../../shared/components/stepper';
import { ProfileModel } from '../../models/profile.model';
//#endregion

@Component({
  selector: 'app-profile-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile-step.component.html',
  styleUrls: ['./profile-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileStepComponent implements FormWizardStepComponent, OnInit {
  //#region Injected by the stepper
  stepper!: StepperApi;
  //#endregion

  //#region Model-driven form
  private profileModel = inject(ProfileModel);
  form!: FormGroup;
  //#endregion

  ngOnInit() {
    // Form will be automatically built by the stepper using the model
    // But we can also build it manually if needed
    if (!this.form) {
      this.form = this.profileModel.buildForm();
    }
  }

  //#region Optional lifecycle/hook
  onShown() {
    // Autofocus first field (if desired)
    // document.querySelector<HTMLInputElement>('[formControlName="name"]')?.focus();
  }

  beforeNext() {
    // Example normalization: trim name
    const name = (this.form.value.name ?? '').toString().trim();
    if (name !== this.form.value.name) {
      this.form.patchValue({ name }, { emitEvent: false });
    }
    
    // Update model with current form data
    this.profileModel.updateData(this.form.value);
    
    // Optionally save as draft
    this.profileModel.saveDraft().subscribe({
      next: (result) => console.log('Profile draft saved:', result),
      error: (error) => console.error('Failed to save profile draft:', error)
    });
    
    return true;
  }
  //#endregion
}