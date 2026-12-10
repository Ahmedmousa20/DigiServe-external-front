//#region Imports
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

// Stepper public API
import {
  ConfigStepperComponent,
  defineSteps,
  StepDefinition,
} from '../../../shared/components/stepper';
// Example steps
import { ProfileStepComponent } from './steps/profile-step/profile-step.component';
import { AttachmentsStepComponent } from './steps/attachments-step/attachments-step.component';
import { ReviewStepComponent } from './steps/review-step/review-step.component';

// Models
import { ProfileModel } from './models/profile.model';
import { AttachmentsModel } from './models/attachments.model';

// Services
import { WizardIntegrationService } from './services/wizard-integration.service';
//#endregion

@Component({
  selector: 'app-wizard-demo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfigStepperComponent, TranslateModule],
  templateUrl: './wizard-demo.component.html',
  styleUrls: ['./wizard-demo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WizardDemoComponent {
  //#region View model (labels, progress)
  currentId = 'profile';
  currentIndex = 0;
  //#endregion

  //#region Models and Services
  private profileModel = inject(ProfileModel);
  private attachmentsModel = inject(AttachmentsModel);
  private wizardIntegration = inject(WizardIntegrationService);
  //#endregion

  //#region Steps (declarative with model-driven support)
  // Model-driven stepper automatically:
  // 1. Builds forms using model.buildForm()
  // 2. Injects forms into step components
  // 3. Updates models with form data
  // 4. Provides save() and saveDraft() capabilities
  steps = defineSteps([
    {
      id: 'profile',
      label: 'الصفحه الشخصيه',
      stepName: 'STEPS_MARK.STEP_1',
      component: ProfileStepComponent,
      requireValidForm: true,
      nextLabel: 'التالي',
      // Model-driven configuration
      model: this.profileModel,
      // Example: allow fast-track branching
      scrollToFirstError: true,
      nextId: (get) =>
        get.value<{ fastTrack?: boolean }>('profile')?.fastTrack ? 'review' : undefined,
      completed: (get) => !!get.value<{ name?: string; email?: string }>('profile')?.email,
      // PrimeNG UI hints (optional)
      prime: { icon: 'pi pi-user', badge: 1 },
    },
    {
      id: 'attachments',
      label: 'المرفقات',
      stepName: 'STEPS_MARK.STEP_2',
      component: AttachmentsStepComponent,
      requireValidForm: true,
      // Model-driven configuration
      model: this.attachmentsModel,
      // Only show attachments if profile.needDocs is true
      visible: (get) => !!get.value<{ needDocs?: boolean }>('profile')?.needDocs,
      nextLabel: 'Review',
      // PrimeNG UI hints (optional)
      prime: { icon: 'pi pi-paperclip', badge: 2 },
    },
    {
      id: 'review',
      label: 'Review & Submit',
      stepName: 'STEPS_MARK.STEP_3',
      component: ReviewStepComponent,
      nextLabel: 'Submit',
      // PrimeNG UI hints (optional)
      prime: { icon: 'pi pi-check', badge: 3 },
    },
  ] as const satisfies ReadonlyArray<StepDefinition>);
  //#endregion

  //#region Event handlers
  onStepChanged(e: { id: string; index: number }) {
    this.currentId = e.id;
    this.currentIndex = e.index;
  }

  async onSubmit(payload: Record<string, unknown>) {
    console.log('Wizard payload:', payload);

    // Validate all steps before submission
    const validation = this.wizardIntegration.validateAllSteps();
    if (!validation.isValid) {
      alert(`Validation failed: ${validation.errors.join(', ')}`);
      return;
    }

    try {
      // Save all models using integration service
      const result = await this.wizardIntegration.saveAllSteps().toPromise();

      if (result?.success) {
        console.log('All data saved successfully:', result.results);
        alert('Successfully submitted! Check console for details.');
      } else {
        throw new Error('Save operation failed');
      }
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Submission failed. Please try again.');
    }
  }
  //#endregion
}
