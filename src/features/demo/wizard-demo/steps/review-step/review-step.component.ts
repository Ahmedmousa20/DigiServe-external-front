//#region Imports
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardStepComponent, StepperApi } from '../../../../../shared/components/stepper';
//#endregion

@Component({
  selector: 'app-review-step',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './review-step.component.html',
  styleUrls: ['./review-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewStepComponent implements WizardStepComponent {
  //#region Injected
  stepper!: StepperApi;
  //#endregion

  //#region VM
  // Pull values lazily on render; you can also update onShown if needed.
  get payload() {
    return this.stepper.allValues();
  }

  onShown() {
    // Could trigger analytics, etc.
  }

  // Non-form step example: simple validity (always ok)
  isValid() {
    return true;
  }
  //#endregion

  //#region Actions
  editProfile() {
    this.stepper.goTo('profile');
  }
  //#endregion
}