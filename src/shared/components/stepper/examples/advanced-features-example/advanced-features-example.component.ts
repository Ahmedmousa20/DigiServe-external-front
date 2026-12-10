/**
 * Advanced features example demonstrating:
 * - Auto-save functionality
 * - Performance metrics
 * - Validation caching
 * - Navigation history
 * - Dynamic step visibility
 * - Conditional branching
 */

import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { defineSteps } from '../../stepper.types';
import { ConfigStepperComponent } from '../../config-stepper.component';

@Component({
  selector: 'advanced-features-example',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfigStepperComponent],
  template: `
    <div class="example-container">
      <h2>Advanced Features Example</h2>
      <p>Demonstrates auto-save, metrics, caching, and dynamic navigation.</p>

      <config-stepper
        #stepper
        [steps]="steps"
        [debug]="true"
        [autoSaveKey]="'advanced-wizard'"
        [asyncTimeout]="5000"
        (stepChange)="onStepChange($event)"
        (navigationBlocked)="onNavigationBlocked($event)"
        (navigationError)="onNavigationError($event)"
        (autoSaved)="onAutoSaved($event)"
        (submit)="onSubmit($event)"
      >
        <!-- Custom header -->
        <div stepper-header class="header-controls">
          <h3>Advanced Wizard Demo</h3>
          <div class="header-actions">
            <button type="button" class="btn btn-outline btn-sm" (click)="showMetrics()">
              📊 Metrics
            </button>
            <button type="button" class="btn btn-outline btn-sm" (click)="validateAll()">
              ✓ Validate All
            </button>
            <button type="button" class="btn btn-outline btn-sm" (click)="stepper.reset(true)">
              🔄 Reset
            </button>
          </div>
        </div>

        <!-- Custom footer -->
        <div stepper-footer class="footer-controls">
          <button
            type="button"
            class="btn btn-outline"
            (click)="stepper.prev()"
            [disabled]="!canGoPrev()"
          >
            Previous
          </button>

          <div class="center-info">
            <span class="step-indicator">
              Step {{ currentStepIndex + 1 }} of {{ totalSteps }}
            </span>
          </div>

          <div class="right-actions">
            <button type="button" class="btn btn-outline" (click)="saveProgress()">💾 Save</button>
            <button type="button" class="btn btn-primary" (click)="stepper.next()">
              {{ getNextLabel() }}
            </button>
          </div>
        </div>
      </config-stepper>

      <!-- Debug panel -->
      <div *ngIf="showDebugPanel" class="debug-panel">
        <h4>Debug Information</h4>
        <div class="debug-grid">
          <div class="debug-section">
            <h5>Current Step</h5>
            <pre>{{ currentStepInfo | json }}</pre>
          </div>
          <div class="debug-section">
            <h5>Navigation History</h5>
            <pre>{{ navigationHistory | json }}</pre>
          </div>
          <div class="debug-section">
            <h5>Performance Metrics</h5>
            <pre>{{ performanceMetrics | json }}</pre>
          </div>
          <div class="debug-section">
            <h5>Visible Steps</h5>
            <pre>{{ visibleSteps | json }}</pre>
          </div>
        </div>
      </div>

      <!-- Auto-save indicator -->
      <div *ngIf="showAutoSaveIndicator" class="auto-save-indicator">
        ✅ Progress saved automatically
      </div>
    </div>
  `,
  styles: [
    `
      .example-container {
        max-width: 1000px;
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
      }

      :host-context(.dark) .example-container h2 {
        color: var(--color-white);
      }

      .example-container p {
        color: var(--color-slate);
      }

      :host-context(.dark) .example-container p {
        color: var(--color-slate-light);
      }

      .header-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-bottom: 1px solid var(--border-light);
        background: var(--bg-white);
      }

      :host-context(.dark) .header-controls {
        border-bottom-color: var(--border-dark);
        background: var(--bg-surface-dark);
      }

      .header-actions {
        display: flex;
        gap: 0.5rem;
      }

      .footer-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-top: 1px solid #e0e0e0;
      }

      .center-info {
        flex: 1;
        text-align: center;
      }

      .step-indicator {
        font-weight: 500;
        color: #666;
      }

      .right-actions {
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

      .btn-sm {
        padding: 0.25rem 0.5rem;
        font-size: 0.75rem;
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

      .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .debug-panel {
        margin-top: 2rem;
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 4px;
        border: 1px solid #e0e0e0;
      }

      .debug-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
      }

      .debug-section {
        background: white;
        padding: 1rem;
        border-radius: 4px;
        border: 1px solid #e0e0e0;
      }

      .debug-section h5 {
        margin-top: 0;
        margin-bottom: 0.5rem;
        color: #333;
      }

      .debug-section pre {
        font-size: 0.75rem;
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .auto-save-indicator {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 4px;
        font-size: 0.875rem;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
      }

      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `,
  ],
})
export class AdvancedFeaturesExampleComponent {
  showDebugPanel = false;
  showAutoSaveIndicator = false;
  currentStepIndex = 0;
  totalSteps = 0;

  currentStepInfo: any = null;
  navigationHistory: string[] = [];
  performanceMetrics: any = null;
  visibleSteps: any[] = [];

  // Define steps with advanced features
  steps = defineSteps([
    {
      id: 'account-type',
      label: 'Account Type',
      stepName: 'Step 1',
      component: AccountTypeStepComponent,
      requireValidForm: true,
      prime: {
        icon: 'pi pi-user',
        badge: '1',
      },
    },
    {
      id: 'personal-details',
      label: 'Personal Details',
      stepName: 'Step 2',
      component: PersonalDetailsStepComponent,
      requireValidForm: true,
      visible: (get) => {
        const accountType = get.value<{ type: string }>('account-type');
        return accountType?.type === 'personal';
      },
      prime: {
        icon: 'pi pi-id-card',
        badge: '2',
      },
    },
    {
      id: 'business-details',
      label: 'Business Details',
      stepName: 'Step 3',
      component: BusinessDetailsStepComponent,
      requireValidForm: true,
      visible: (get) => {
        const accountType = get.value<{ type: string }>('account-type');
        return accountType?.type === 'business';
      },
      prime: {
        icon: 'pi pi-building',
        badge: '2',
      },
    },
    {
      id: 'verification',
      label: 'Verification',
      stepName: 'Step 4',
      component: VerificationStepComponent,
      canEnter: async (get) => {
        // Simulate async validation
        await new Promise((resolve) => setTimeout(resolve, 100));
        return get.has('account-type');
      },
      prime: {
        icon: 'pi pi-shield',
        badge: '3',
      },
    },
    {
      id: 'confirmation',
      label: 'Confirmation',
      stepName: 'Step 5',
      component: ConfirmationStepComponent,
      completed: (get) => {
        return (
          get.has('account-type') && (get.has('personal-details') || get.has('business-details'))
        );
      },
      prime: {
        icon: 'pi pi-check',
        badge: '4',
      },
    },
  ] as const);

  onStepChange(event: { id: string; index: number; direction: 'forward' | 'backward' }) {
    this.currentStepIndex = event.index;
    this.updateDebugInfo();
  }

  onNavigationBlocked(event: { from: string; to: string; reason: string; details?: string }) {
    console.warn('Navigation blocked:', event);
    const messages = {
      validation: 'Please fix the form errors before continuing',
      guard: 'You cannot access this step yet',
      hook: 'Step validation failed',
    };

    alert(messages[event.reason as keyof typeof messages] || 'Cannot proceed');
  }

  onNavigationError(event: { step: string; error: Error; phase: string }) {
    console.error('Navigation error:', event);

    if (event.error.message.includes('timeout')) {
      alert('Operation timed out. Please try again.');
    } else {
      alert('An unexpected error occurred.');
    }
  }

  onAutoSaved(event: { stepId: string; data: unknown }) {
    this.showAutoSaveIndicator = true;
    setTimeout(() => {
      this.showAutoSaveIndicator = false;
    }, 3000);
  }

  onSubmit(data: Record<string, unknown>) {
    alert('Wizard completed successfully!');
  }

  canGoPrev(): boolean {
    return this.currentStepIndex > 0;
  }

  getNextLabel(): string {
    return this.currentStepIndex === this.totalSteps - 1 ? 'Complete' : 'Next';
  }

  saveProgress() {
    // The stepper will handle the actual saving via auto-save
  }

  async showMetrics() {
    this.showDebugPanel = !this.showDebugPanel;
    if (this.showDebugPanel) {
      this.updateDebugInfo();
    }
  }

  async validateAll() {
    console.log('Validating all steps...');
    // In a real implementation, you'd access the stepper instance
    alert('All steps validated (demo)');
  }

  private updateDebugInfo() {
    // Simulate getting debug info from stepper
    this.currentStepInfo = {
      id: `step-${this.currentStepIndex}`,
      index: this.currentStepIndex,
      timestamp: new Date().toISOString(),
    };

    this.navigationHistory = [
      'account-type',
      ...(this.currentStepIndex > 0 ? ['personal-details'] : []),
      ...(this.currentStepIndex > 1 ? ['verification'] : []),
    ];

    this.performanceMetrics = {
      navigationCount: this.currentStepIndex + 1,
      averageNavigationTime: 150 + Math.random() * 100,
      slowestNavigation: 300 + Math.random() * 200,
      validationCacheHits: Math.floor(Math.random() * 20),
    };

    this.visibleSteps = this.steps
      .filter((_, index) => index <= this.currentStepIndex + 1)
      .map((step, index) => ({
        id: step.id,
        visited: index <= this.currentStepIndex,
        completed: index < this.currentStepIndex,
        valid: true,
      }));

    this.totalSteps = this.steps.length;
  }
}

// Step Components
@Component({
  selector: 'account-type-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Choose Account Type</h3>
      <p>Select the type of account you want to create.</p>

      <form [formGroup]="form" class="form-grid">
        <div class="radio-group">
          <label class="radio-option">
            <input type="radio" formControlName="type" value="personal" />
            <div class="radio-content">
              <strong>Personal Account</strong>
              <p>For individual users</p>
            </div>
          </label>

          <label class="radio-option">
            <input type="radio" formControlName="type" value="business" />
            <div class="radio-content">
              <strong>Business Account</strong>
              <p>For companies and organizations</p>
            </div>
          </label>
        </div>

        <div *ngIf="form.get('type')?.invalid && form.get('type')?.touched" class="error-message">
          Please select an account type
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
      }
      .form-grid {
        display: grid;
        gap: 1rem;
        max-width: 500px;
      }
      .radio-group {
        display: grid;
        gap: 1rem;
      }
      .radio-option {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
        padding: 1rem;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        cursor: pointer;
        transition: border-color 0.2s;
      }
      .radio-option:hover {
        border-color: #007bff;
      }
      .radio-option input:checked + .radio-content {
        color: #007bff;
      }
      .radio-content p {
        margin: 0.25rem 0 0 0;
        color: #666;
        font-size: 0.875rem;
      }
      .error-message {
        color: #dc3545;
        font-size: 0.875rem;
      }
    `,
  ],
})
export class AccountTypeStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      type: ['', Validators.required],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }

  onShown(): void {
    console.log('Account type step shown');
  }
}

@Component({
  selector: 'personal-details-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Personal Details</h3>
      <form [formGroup]="form" class="form-grid">
        <div class="form-field">
          <label>Full Name *</label>
          <input type="text" formControlName="fullName" class="form-input" />
        </div>
        <div class="form-field">
          <label>Date of Birth</label>
          <input type="date" formControlName="dateOfBirth" class="form-input" />
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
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
      .form-input {
        padding: 0.5rem;
        border: 1px solid #ccc;
        border-radius: 4px;
      }
    `,
  ],
})
export class PersonalDetailsStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      dateOfBirth: [''],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }
}

@Component({
  selector: 'business-details-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Business Details</h3>
      <form [formGroup]="form" class="form-grid">
        <div class="form-field">
          <label>Company Name *</label>
          <input type="text" formControlName="companyName" class="form-input" />
        </div>
        <div class="form-field">
          <label>Tax ID</label>
          <input type="text" formControlName="taxId" class="form-input" />
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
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
      .form-input {
        padding: 0.5rem;
        border: 1px solid #ccc;
        border-radius: 4px;
      }
    `,
  ],
})
export class BusinessDetailsStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      companyName: ['', Validators.required],
      taxId: [''],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }
}

@Component({
  selector: 'verification-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="step-content">
      <h3>Verification</h3>
      <p>Please verify your information before proceeding.</p>
      <div class="verification-status">
        <div class="status-item">
          <span class="status-icon">✅</span>
          <span>Account type selected</span>
        </div>
        <div class="status-item">
          <span class="status-icon">✅</span>
          <span>Details provided</span>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
      }
      .verification-status {
        margin-top: 1rem;
      }
      .status-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
      }
      .status-icon {
        font-size: 1.2rem;
      }
    `,
  ],
})
export class VerificationStepComponent {
  stepper: any;

  onShown(): void {
    console.log('Verification step shown');
  }
}

@Component({
  selector: 'confirmation-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="step-content">
      <h3>Confirmation</h3>
      <p>Your account setup is complete!</p>
      <div class="success-message">
        🎉 Congratulations! Your account has been created successfully.
      </div>
    </div>
  `,
  styles: [
    `
      .step-content {
        padding: 2rem;
        text-align: center;
      }
      .success-message {
        margin-top: 2rem;
        padding: 1rem;
        background: #d4edda;
        border: 1px solid #c3e6cb;
        border-radius: 4px;
        color: #155724;
      }
    `,
  ],
})
export class ConfirmationStepComponent {
  stepper: any;

  onShown(): void {
    console.log('Confirmation step shown');
  }
}
