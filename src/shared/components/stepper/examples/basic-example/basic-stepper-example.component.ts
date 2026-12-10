/**
 * Basic usage example of the WizardStepperComponent
 */

import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { defineSteps } from '../../stepper.types';
import { ConfigStepperComponent } from '../../config-stepper.component';

@Component({
  selector: 'basic-stepper-example',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfigStepperComponent],
  template: `
    <div class="example-container">
      <h2>Basic Stepper Example</h2>
      <p>Simple wizard with form validation and linear navigation.</p>

      <config-stepper
        #stepper
        [steps]="steps"
        [linear]="true"
        (stepChange)="onStepChange($event)"
        (submit)="onSubmit($event)"
      >
        <!-- Custom footer -->
        <div stepper-footer class="flex justify-between p-4 border-t">
          <button
            type="button"
            class="btn btn-outline"
            (click)="stepper.prev()"
            [disabled]="currentStepIndex === 0"
          >
            Previous
          </button>
          <button type="button" class="btn btn-primary" (click)="stepper.next()">
            {{ isLastStep ? 'Submit' : 'Next' }}
          </button>
        </div>
      </config-stepper>
    </div>
  `,
  styles: [
    `
      .example-container {
        max-width: 800px;
        margin: 0 auto;
        padding: 2rem;
        background: var(--bg-white);
        min-height: 100vh;
      }

      :host-context(.dark) .example-container {
        background: var(--bg-surface-dark);
      }

      .btn {
        padding: 0.5rem 1rem;
        border: 1px solid var(--border-light);
        border-radius: 4px;
        cursor: pointer;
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

      .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `,
  ],
})
export class BasicStepperExampleComponent {
  currentStepIndex = 0;
  isLastStep = false;

  steps = defineSteps([
    {
      id: 'personal-info',
      label: 'Personal Information',
      stepName: 'Step 1',

      component: PersonalInfoStepComponent,
      requireValidForm: true,
    },
    {
      id: 'contact-info',
      label: 'Contact Information',
      stepName: 'Step 2',
      component: ContactInfoStepComponent,
      requireValidForm: true,
    },
    {
      id: 'review',
      label: 'Review & Submit',
      stepName: 'Step 3',
      component: ReviewStepComponent,
    },
  ] as const);

  onStepChange(event: { id: string; index: number; direction: 'forward' | 'backward' }) {
    this.currentStepIndex = event.index;
    this.isLastStep = event.index === this.steps.length - 1;
    console.log('Step changed:', event);
  }

  onSubmit(data: Record<string, unknown>) {
    console.log('Form submitted:', data);
    alert('Form submitted successfully!');
  }
}

// Step Components
@Component({
  selector: 'personal-info-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Personal Information</h3>
      <form [formGroup]="form" class="form-grid">
        <div class="form-field">
          <label for="firstName">First Name *</label>
          <input
            id="firstName"
            type="text"
            formControlName="firstName"
            placeholder="Enter your first name"
            class="form-input"
          />
          <div
            *ngIf="form.get('firstName')?.invalid && form.get('firstName')?.touched"
            class="error-message"
          >
            First name is required
          </div>
        </div>

        <div class="form-field">
          <label for="lastName">Last Name *</label>
          <input
            id="lastName"
            type="text"
            formControlName="lastName"
            placeholder="Enter your last name"
            class="form-input"
          />
          <div
            *ngIf="form.get('lastName')?.invalid && form.get('lastName')?.touched"
            class="error-message"
          >
            Last name is required
          </div>
        </div>

        <div class="form-field">
          <label for="dateOfBirth">Date of Birth</label>
          <input id="dateOfBirth" type="date" formControlName="dateOfBirth" class="form-input" />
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

      .form-grid {
        display: grid;
        gap: 1rem;
        max-width: 500px;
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
export class PersonalInfoStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      dateOfBirth: [''],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }

  onShown(): void {
    setTimeout(() => {
      const firstInput = document.querySelector('#firstName') as HTMLInputElement;
      firstInput?.focus();
    }, 100);
  }
}

@Component({
  selector: 'contact-info-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-content">
      <h3>Contact Information</h3>
      <form [formGroup]="form" class="form-grid">
        <div class="form-field">
          <label for="email">Email Address *</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="Enter your email"
            class="form-input"
          />
          <div
            *ngIf="form.get('email')?.invalid && form.get('email')?.touched"
            class="error-message"
          >
            <span *ngIf="form.get('email')?.errors?.['required']">Email is required</span>
            <span *ngIf="form.get('email')?.errors?.['email']">Please enter a valid email</span>
          </div>
        </div>

        <div class="form-field">
          <label for="phone">Phone Number</label>
          <input
            id="phone"
            type="tel"
            formControlName="phone"
            placeholder="Enter your phone number"
            class="form-input"
          />
        </div>

        <div class="form-field">
          <label for="address">Address</label>
          <textarea
            id="address"
            formControlName="address"
            placeholder="Enter your address"
            class="form-input"
            rows="3"
          ></textarea>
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

      .form-grid {
        display: grid;
        gap: 1rem;
        max-width: 500px;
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
export class ContactInfoStepComponent {
  form: FormGroup;
  stepper: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      address: [''],
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }

  onShown(): void {
    setTimeout(() => {
      const emailInput = document.querySelector('#email') as HTMLInputElement;
      emailInput?.focus();
    }, 100);
  }
}

@Component({
  selector: 'review-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="step-content">
      <h3>Review Your Information</h3>

      <div class="review-section">
        <h4>Personal Information</h4>
        <div class="info-grid">
          <div>
            <strong>Name:</strong> {{ personalInfo?.firstName }} {{ personalInfo?.lastName }}
          </div>
          <div *ngIf="personalInfo?.dateOfBirth">
            <strong>Date of Birth:</strong> {{ personalInfo?.dateOfBirth | date }}
          </div>
        </div>
      </div>

      <div class="review-section">
        <h4>Contact Information</h4>
        <div class="info-grid">
          <div><strong>Email:</strong> {{ contactInfo?.email }}</div>
          <div *ngIf="contactInfo?.phone"><strong>Phone:</strong> {{ contactInfo?.phone }}</div>
          <div *ngIf="contactInfo?.address">
            <strong>Address:</strong> {{ contactInfo?.address }}
          </div>
        </div>
      </div>

      <div class="review-actions">
        <p>Please review your information above and click Submit to complete the process.</p>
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

      .review-section {
        margin-bottom: 2rem;
        padding: 1rem;
        border: 1px solid var(--border-light);
        border-radius: 4px;
        background: var(--bg-white);
      }

      :host-context(.dark) .review-section {
        border-color: var(--border-dark);
        background: var(--bg-surface-dark);
      }

      .review-section h4 {
        margin-top: 0;
        color: var(--color-onyx);
      }

      :host-context(.dark) .review-section h4 {
        color: var(--color-white);
      }

      .info-grid {
        display: grid;
        gap: 0.5rem;
      }

      .info-grid div {
        color: var(--color-slate);
      }

      :host-context(.dark) .info-grid div {
        color: var(--color-slate-light);
      }

      .review-actions {
        padding: 1rem;
        background: var(--bg-mint-very-light);
        border-radius: 4px;
        text-align: center;
      }

      :host-context(.dark) .review-actions {
        background: var(--bg-forest-dark);
      }

      .review-actions p {
        color: var(--color-slate);
        margin: 0;
      }

      :host-context(.dark) .review-actions p {
        color: var(--color-slate-light);
      }
    `,
  ],
})
export class ReviewStepComponent {
  stepper: any;
  personalInfo: any;
  contactInfo: any;

  onShown(): void {
    if (this.stepper) {
      this.personalInfo = this.stepper.valueOf('personal-info');
      this.contactInfo = this.stepper.valueOf('contact-info');
    }
  }
}
