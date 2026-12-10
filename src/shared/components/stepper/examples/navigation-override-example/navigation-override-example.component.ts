/**
 * Example demonstrating how to override or extend navigation logic
 * in the ConfigStepperComponent - FIXED VERSION WITH PROPER THEMING
 */

import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { defineSteps, NavigationHandler, CancelHandler } from '../../stepper.types';
import { ConfigStepperComponent } from '../../config-stepper.component';

// Step components defined first so they can be referenced in the main component
@Component({
  selector: 'profile-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Profile Information</h3>
      <form [formGroup]="form" class="form-grid">
        <div class="form-field">
          <label for="name">Name *</label>
          <input
            id="name"
            type="text"
            formControlName="name"
            placeholder="Enter your name"
            class="form-input"
          />
          <div *ngIf="form.get('name')?.invalid && form.get('name')?.touched" class="error-message">
            Name is required
          </div>
        </div>

        <div class="form-field">
          <label>
            <input type="checkbox" formControlName="hasPreferences" />
            I want to set preferences
          </label>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
        background: var(--bg-white);
      }

      :host-context(.dark) .step-content {
        background: var(--bg-surface-dark);
      }

      .step-content h3 {
        color: var(--color-onyx);
        margin-bottom: 1rem;
      }

      :host-context(.dark) .step-content h3 {
        color: var(--color-white);
      }

      .form-grid {
        display: grid;
        gap: 1rem;
        max-width: 400px;
      }
      .form-field {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .form-field label {
        color: var(--color-onyx);
        font-weight: 500;
      }

      :host-context(.dark) .form-field label {
        color: var(--color-white);
      }

      .form-input {
        padding: 0.5rem;
        border: 1px solid var(--border-light);
        border-radius: 4px;
        background: var(--bg-white);
        color: var(--color-onyx);
        transition: border-color 0.2s ease;
      }

      :host-context(.dark) .form-input {
        border-color: var(--border-dark);
        background: var(--bg-surface-dark);
        color: var(--color-white);
      }

      .form-input:focus {
        outline: none;
        border-color: var(--bg-royal);
      }

      :host-context(.dark) .form-input:focus {
        border-color: var(--bg-forest-green);
      }

      .error-message {
        color: var(--color-crimson);
        font-size: 0.875rem;
      }

      :host-context(.dark) .error-message {
        color: var(--color-red-500);
      }
    `,
  ],
})
export class ProfileStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      hasPreferences: [true],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }

  async beforeNext(): Promise<boolean> {
    const name = this.form.get('name')?.value?.trim();
    if (!name) {
      alert('Please enter your name');
      return false;
    }
    return true;
  }

  onShown() {
    setTimeout(() => {
      const input = document.querySelector('#name') as HTMLInputElement;
      input?.focus();
    }, 100);
  }
}

@Component({
  selector: 'preferences-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Preferences</h3>
      <form [formGroup]="form" class="form-grid">
        <div class="form-field">
          <label for="theme">Theme</label>
          <select id="theme" formControlName="theme" class="form-input">
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="auto">Auto</option>
          </select>
        </div>

        <div class="form-field">
          <label>
            <input type="checkbox" formControlName="notifications" />
            Enable notifications
          </label>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
        background: var(--bg-white);
      }

      :host-context(.dark) .step-content {
        background: var(--bg-surface-dark);
      }

      .step-content h3 {
        color: var(--color-onyx);
        margin-bottom: 1rem;
      }

      :host-context(.dark) .step-content h3 {
        color: var(--color-white);
      }

      .form-grid {
        display: grid;
        gap: 1rem;
        max-width: 400px;
      }
      .form-field {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .form-field label {
        color: var(--color-onyx);
        font-weight: 500;
      }

      :host-context(.dark) .form-field label {
        color: var(--color-white);
      }

      .form-input {
        padding: 0.5rem;
        border: 1px solid var(--border-light);
        border-radius: 4px;
        background: var(--bg-white);
        color: var(--color-onyx);
        transition: border-color 0.2s ease;
      }

      :host-context(.dark) .form-input {
        border-color: var(--border-dark);
        background: var(--bg-surface-dark);
        color: var(--color-white);
      }

      .form-input:focus {
        outline: none;
        border-color: var(--bg-royal);
      }

      :host-context(.dark) .form-input:focus {
        border-color: var(--bg-forest-green);
      }
    `,
  ],
})
export class PreferencesStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      theme: ['light'],
      notifications: [true],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }

  onShown() {
    console.log('Preferences step shown');
  }
}

@Component({
  selector: 'review-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="step-content">
      <h3>Review & Submit</h3>
      <div class="review-section">
        <h4>Profile</h4>
        <p><strong>Name:</strong> {{ profileData?.name }}</p>
        <p><strong>Preferences:</strong> {{ profileData?.hasPreferences ? 'Yes' : 'No' }}</p>
      </div>
      <div class="review-section" *ngIf="preferencesData">
        <h4>Preferences</h4>
        <p><strong>Theme:</strong> {{ preferencesData?.theme }}</p>
        <p>
          <strong>Notifications:</strong>
          {{ preferencesData?.notifications ? 'Enabled' : 'Disabled' }}
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
        background: var(--bg-white);
      }

      :host-context(.dark) .step-content {
        background: var(--bg-surface-dark);
      }

      .step-content h3 {
        color: var(--color-onyx);
        margin-bottom: 1rem;
      }

      :host-context(.dark) .step-content h3 {
        color: var(--color-white);
      }

      .review-section {
        margin-bottom: 1.5rem;
        padding: 1rem;
        border: 1px solid var(--border-light);
        border-radius: 4px;
        background: var(--bg-mint-very-light);
      }

      :host-context(.dark) .review-section {
        border-color: var(--border-dark);
        background: var(--bg-forest-dark);
      }

      .review-section h4 {
        margin-top: 0;
        color: var(--color-onyx);
      }

      :host-context(.dark) .review-section h4 {
        color: var(--color-white);
      }

      .review-section p {
        color: var(--color-slate);
        margin: 0.5rem 0;
      }

      :host-context(.dark) .review-section p {
        color: var(--color-slate-light);
      }
    `,
  ],
})
export class ReviewStepComponent {
  stepper: any;
  profileData: any;
  preferencesData: any;

  onShown() {
    if (this.stepper) {
      this.profileData = this.stepper.valueOf('profile');
      this.preferencesData = this.stepper.valueOf('preferences');
    }
  }

  isValid(): boolean {
    return !!this.profileData?.name;
  }
}

@Component({
  selector: 'navigation-override-example',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfigStepperComponent],
  template: `
    <div class="example-container">
      <h2>Navigation Override Example</h2>
      <p>Demonstrates custom navigation handlers, events, and cancel logic.</p>

      <config-stepper
        #stepper
        [steps]="steps"
        [onNext]="customNextHandler"
        [onPrev]="customPrevHandler"
        [onCancel]="customCancelHandler"
        (beforeNext)="onBeforeNext($event)"
        (beforePrev)="onBeforePrev($event)"
        (cancelRequested)="onCancelRequested($event)"
        (stepChange)="onStepChange($event)"
        (submit)="onSubmit($event)"
      >
        <!-- Custom footer with navigation controls -->
        <div stepper-footer class="footer-controls">
          <div class="left-controls">
            <button type="button" class="btn btn-danger" (click)="stepper.cancel()">
              Cancel Wizard
            </button>
            <button
              type="button"
              class="btn btn-outline"
              (click)="stepper.prev()"
              [disabled]="!canGoPrev"
            >
              Previous
            </button>
          </div>

          <div class="right-controls">
            <button
              type="button"
              class="btn btn-outline"
              (click)="saveAndExit()"
              *ngIf="showSaveAndExit"
            >
              Save & Exit
            </button>
            <button type="button" class="btn btn-primary" (click)="stepper.next()">
              {{ getNextLabel() }}
            </button>
          </div>
        </div>
      </config-stepper>

      <!-- Confirmation dialog -->
      <div *ngIf="showCancelDialog" class="modal-overlay" (click)="showCancelDialog = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <h3>Confirm Cancel</h3>
          <p>Are you sure you want to cancel? Your progress will be lost.</p>
          <div class="modal-actions">
            <button class="btn btn-outline" (click)="showCancelDialog = false">Keep Working</button>
            <button class="btn btn-danger" (click)="confirmCancel()">Yes, Cancel</button>
          </div>
        </div>
      </div>

      <!-- Log display -->
      <div class="log-section">
        <h4>Navigation Log</h4>
        <div class="log-container">
          <div *ngFor="let log of navigationLogs" class="log-entry">
            <span class="log-time">{{ log.time | date: 'HH:mm:ss' }}</span>
            <span class="log-message">{{ log.message }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .example-container {
        max-width: 900px;
        margin: 0 auto;
        padding: 2rem;
        background: var(--bg-white);
        min-height: 100vh;
      }

      :host-context(.dark) .example-container {
        background: var(--bg-surface-dark);
      }

      .example-container h2 {
        color: var(--color-onyx);
        margin-bottom: 0.5rem;
      }

      :host-context(.dark) .example-container h2 {
        color: var(--color-white);
      }

      .example-container p {
        color: var(--color-slate);
        margin-bottom: 2rem;
      }

      :host-context(.dark) .example-container p {
        color: var(--color-slate-light);
      }

      .footer-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-top: 1px solid var(--border-light);
        gap: 1rem;
        background: var(--bg-white);
      }

      :host-context(.dark) .footer-controls {
        border-top-color: var(--border-dark);
        background: var(--bg-surface-dark);
      }

      .left-controls,
      .right-controls {
        display: flex;
        gap: 0.5rem;
      }

      .btn {
        padding: 0.5rem 1rem;
        border: 1px solid var(--border-light);
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.875rem;
        transition: all 0.2s ease;
      }

      :host-context(.dark) .btn {
        border-color: var(--border-dark);
      }

      .btn-outline {
        background: var(--bg-white);
        color: var(--color-onyx);
      }

      :host-context(.dark) .btn-outline {
        background: var(--bg-surface-dark);
        color: var(--color-white);
      }

      .btn-outline:hover {
        background: var(--bg-ice-blue);
        border-color: var(--bg-royal);
      }

      :host-context(.dark) .btn-outline:hover {
        background: var(--bg-forest-dark);
        border-color: var(--bg-forest-green);
      }

      .btn-primary {
        background: var(--bg-royal);
        color: var(--color-white);
        border-color: var(--bg-royal);
      }

      .btn-primary:hover {
        background: var(--bg-forest-green);
        border-color: var(--bg-forest-green);
      }

      :host-context(.dark) .btn-primary {
        background: var(--bg-forest-green);
        border-color: var(--bg-forest-green);
      }

      :host-context(.dark) .btn-primary:hover {
        background: var(--bg-deep-emerald);
        border-color: var(--bg-deep-emerald);
      }

      .btn-danger {
        background: var(--bg-crimson-dark);
        color: var(--color-white);
        border-color: var(--bg-crimson-dark);
      }

      .btn-danger:hover {
        background: var(--bg-crimson-deep);
        border-color: var(--bg-crimson-deep);
      }

      .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal {
        background: var(--bg-white);
        padding: 2rem;
        border-radius: 8px;
        max-width: 400px;
        width: 90%;
        border: 1px solid var(--border-light);
      }

      :host-context(.dark) .modal {
        background: var(--bg-surface-dark);
        border-color: var(--border-dark);
      }

      .modal h3 {
        margin-top: 0;
        color: var(--color-onyx);
      }

      :host-context(.dark) .modal h3 {
        color: var(--color-white);
      }

      .modal p {
        color: var(--color-slate);
      }

      :host-context(.dark) .modal p {
        color: var(--color-slate-light);
      }

      .modal-actions {
        display: flex;
        gap: 0.5rem;
        justify-content: flex-end;
        margin-top: 1.5rem;
      }

      .log-section {
        margin-top: 2rem;
        padding: 1rem;
        background: var(--bg-mint-very-light);
        border-radius: 4px;
        border: 1px solid var(--border-light);
      }

      :host-context(.dark) .log-section {
        background: var(--bg-forest-dark);
        border-color: var(--border-dark);
      }

      .log-section h4 {
        margin-top: 0;
        color: var(--color-onyx);
      }

      :host-context(.dark) .log-section h4 {
        color: var(--color-white);
      }

      .log-container {
        max-height: 200px;
        overflow-y: auto;
        border: 1px solid var(--border-light);
        background: var(--bg-white);
        padding: 0.5rem;
        border-radius: 4px;
      }

      :host-context(.dark) .log-container {
        border-color: var(--border-dark);
        background: var(--bg-surface-dark);
      }

      .log-entry {
        display: flex;
        gap: 0.5rem;
        padding: 0.25rem 0;
        font-size: 0.875rem;
      }

      .log-time {
        color: var(--color-slate);
        font-family: monospace;
      }

      :host-context(.dark) .log-time {
        color: var(--color-slate-light);
      }

      .log-message {
        flex: 1;
        color: var(--color-onyx);
      }

      :host-context(.dark) .log-message {
        color: var(--color-white);
      }

      @media (max-width: 768px) {
        .footer-controls {
          flex-direction: column;
          gap: 1rem;
        }

        .left-controls,
        .right-controls {
          width: 100%;
          justify-content: center;
        }
      }
    `,
  ],
})
export class NavigationOverrideExampleComponent {
  canGoPrev = true;
  showSaveAndExit = false;
  showCancelDialog = false;
  navigationLogs: Array<{ time: Date; message: string }> = [];

  // Steps will be initialized in ngOnInit after components are defined
  steps = defineSteps([
    {
      id: 'profile',
      label: 'Profile Information',
      stepName: 'step 1',
      component: ProfileStepComponent,
      requireValidForm: true,
    },
    {
      id: 'preferences',
      label: 'Preferences',
      stepName: 'step 2',
      component: PreferencesStepComponent,
    },
    {
      id: 'review',
      label: 'Review & Submit',
      stepName: 'step 3',
      component: ReviewStepComponent,
    },
  ] as const);

  // Approach 1: Input handlers - called before default logic
  customNextHandler: NavigationHandler = async (currentStep, nextStep) => {
    this.addLog(`Custom next handler: ${currentStep} → ${nextStep}`);

    // Example: Show confirmation for certain transitions
    if (currentStep === 'profile' && nextStep === 'preferences') {
      const confirmed = await this.showConfirmation('Continue to preferences?');
      if (!confirmed) {
        this.addLog('Navigation cancelled by user');
        return false;
      }
    }

    // Example: Auto-save before proceeding
    await this.autoSave(currentStep);

    // Return true to allow default navigation
    return true;
  };

  customPrevHandler: NavigationHandler = async (currentStep, prevStep) => {
    this.addLog(`Custom prev handler: ${currentStep} → ${prevStep}`);

    // Example: Warn about losing unsaved changes
    if (this.hasUnsavedChanges(currentStep)) {
      const confirmed = await this.showConfirmation('You have unsaved changes. Continue?');
      if (!confirmed) {
        this.addLog('Previous navigation cancelled');
        return false;
      }
    }

    return true;
  };

  customCancelHandler: CancelHandler = async (currentStep) => {
    this.addLog(`Custom cancel handler from step: ${currentStep}`);

    // Show confirmation dialog instead of immediate cancel
    this.showCancelDialog = true;
  };

  // Approach 2: Output events - can prevent default behavior
  onBeforeNext(event: {
    currentStep: string;
    nextStep: string | null;
    preventDefault: () => void;
  }) {
    this.addLog(`Before next event: ${event.currentStep} → ${event.nextStep}`);

    // Example: Prevent navigation under certain conditions
    if (event.currentStep === 'review' && !this.isDataValid()) {
      event.preventDefault();
      this.addLog('Navigation prevented - validation failed');
      alert('Please fix validation errors before proceeding');
    }
  }

  onBeforePrev(event: {
    currentStep: string;
    prevStep: string | null;
    preventDefault: () => void;
  }) {
    this.addLog(`Before prev event: ${event.currentStep} → ${event.prevStep}`);

    // Example: Custom logic for specific steps
    if (event.currentStep === 'preferences') {
      this.addLog('Leaving preferences step');
    }
  }

  onCancelRequested(event: { currentStep: string }) {
    this.addLog(`Cancel requested from step: ${event.currentStep}`);
  }

  // Standard stepper events
  onStepChange(event: { id: string; index: number; direction: 'forward' | 'backward' }) {
    this.addLog(`Step changed: ${event.id} (${event.direction})`);

    // Update UI state based on current step
    this.showSaveAndExit = event.id === 'preferences';
    this.canGoPrev = event.index > 0;
  }

  onSubmit(data: Record<string, unknown>) {
    this.addLog('Wizard completed successfully');
    alert('Wizard completed successfully!');
  }

  // Helper methods
  getNextLabel(): string {
    return 'Continue';
  }

  async saveAndExit(): Promise<void> {
    this.addLog('Save and exit requested');
    await this.autoSave('current');
    alert('Progress saved! You can continue later.');
  }

  confirmCancel(): void {
    this.showCancelDialog = false;
    this.addLog('Wizard cancelled by user');
    alert('Wizard cancelled');
  }

  private async showConfirmation(message: string): Promise<boolean> {
    return confirm(message);
  }

  private async autoSave(stepId: string): Promise<void> {
    this.addLog(`Auto-saving step: ${stepId}`);
    // Simulate async save
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  private hasUnsavedChanges(stepId: string): boolean {
    // Simulate checking for unsaved changes
    return stepId === 'preferences';
  }

  private isDataValid(): boolean {
    // Simulate validation
    return Math.random() > 0.3; // 70% chance of being valid
  }

  private addLog(message: string): void {
    this.navigationLogs.unshift({
      time: new Date(),
      message,
    });

    // Keep only last 20 logs
    if (this.navigationLogs.length > 20) {
      this.navigationLogs = this.navigationLogs.slice(0, 20);
    }
  }
}
