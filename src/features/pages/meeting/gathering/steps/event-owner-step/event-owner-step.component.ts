import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TranslatePipe } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { EventManagerComponent } from '@shared/components/managers/event-manager/event-manager.component';

@Component({
  selector: 'app-event-owner-step',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    SelectModule,
    TranslatePipe,
    FileUploadComponent,
    EventManagerComponent,
  ],
  templateUrl: './event-owner-step.component.html',
  styleUrl: './event-owner-step.component.scss',
})
export class EventOwnerStepComponent implements FormWizardStepComponent, OnInit, AfterViewInit {
  form!: FormGroup;
  stepper!: StepperApi;

  ngOnInit() {
    // Initial setup
  }

  ngAfterViewInit() {
    // Set up value change listeners for UI updates only
    setTimeout(() => {
      this.setupValueChangeListeners();
    }, 100);
  }

  private setupValueChangeListeners() {
    if (!this.form) return;

    // Listen to insideTheKingdom changes to reset form fields
    this.form.get('insideTheKingdom')?.valueChanges.subscribe(() => {
      this.resetConditionalFields();
    });
  }

  private resetConditionalFields() {
    if (!this.form) return;

    const insideKingdom = this.form.get('insideTheKingdom')?.value;

    // Define field groups
    const insideKingdomFields = ['unifiedNumber', 'attachmentUrl'];
    const outsideKingdomFields = ['ownerName', 'commercialActivityName', 'officialAssigneeName', 'email', 'phoneNumber'];

    if (insideKingdom) {
      // Reset outside kingdom fields
      this.resetFields(outsideKingdomFields);
    } else {
      // Reset inside kingdom fields
      this.resetFields(insideKingdomFields);
    }
  }

  private resetFields(fieldNames: string[]) {
    fieldNames.forEach(fieldName => {
      this.form.get(fieldName)?.setValue(null);
    });
  }

  onUnifiedNumberInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    // Remove any non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');
    // Limit to 10 characters
    const limitedValue = numericValue.slice(0, 10);
    // Update the form control if the value changed
    if (value !== limitedValue) {
      this.form.get('unifiedNumber')?.setValue(limitedValue);
    }
  }


}
