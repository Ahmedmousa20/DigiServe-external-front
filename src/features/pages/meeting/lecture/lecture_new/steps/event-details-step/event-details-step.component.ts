import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { CommonModule } from '@angular/common';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { RequestActionLogsComponent } from "@features/pages/RequestActionLogs/request-action-logs/request-action-logs.component";
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-event-details-step',
  imports: [
    InputTextModule,
    DatePickerModule,
    CommonModule,
    MultiSelectModule,
    SelectModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    RequestActionLogsComponent
],
  templateUrl: './event-details-step.component.html',
  styleUrl: './event-details-step.component.scss',
})
export class EventDetailsStepComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  requestNumber: string = '';
  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
  }

  /**
   * Ensure time fields are properly initialized as Date objects for time picker
   */

  // Form is built by the Workshop model and passed from stepper
  // No need to build form here - it comes from workshop.buildEventDetailsForm()

  onShown(): void {
    // Focus on first input when step becomes active
    setTimeout(() => {
      const firstInput = document.querySelector(
        'input[formControlName="eventName"]'
      ) as HTMLInputElement;
      firstInput?.focus();
    }, 100);
  }


}
