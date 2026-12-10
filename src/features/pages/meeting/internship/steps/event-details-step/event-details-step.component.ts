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
import { ActivatedRoute } from '@angular/router';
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
  isPendingCompletionOfRequirements: boolean = false;

  constructor(private route: ActivatedRoute,private fb: FormBuilder) {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isPendingCompletionOfRequirements = path.includes('edit');
  }

  ngOnInit(): void {
    // Form will be built by buildForm method
    // Ensure date/time fields are properly initialized as Date objects
    // setTimeout(() => {
    //   this.initializeDateTimeFields();
    // }, 100);
  }

  /**
   * Ensure time fields are properly initialized as Date objects for time picker
   */
  // private initializeDateTimeFields(): void {
  //   const timeFields = ['issueAppointment', 'dueAppointment'];

  //   timeFields.forEach(fieldName => {
  //     const control = this.form?.get(fieldName);
  //     if (control && control.value) {
  //       if (!(control.value instanceof Date)) {
  //         // If it's a time string, parse it and create a Date object
  //         if (typeof control.value === 'string') {
  //           const timeParts = control.value.split(':');
  //           if (timeParts.length >= 2) {
  //             const baseDate = new Date();
  //             baseDate.setFullYear(2000, 0, 1); // Use fixed date for time-only fields
  //             const hours = parseInt(timeParts[0]) || 0;
  //             const minutes = parseInt(timeParts[1]) || 0;
  //             const seconds = timeParts[2] ? parseInt(timeParts[2].split('.')[0]) || 0 : 0;
  //             baseDate.setHours(hours, minutes, seconds, 0);
  //             control.setValue(baseDate, { emitEvent: false });
  //           }
  //         } else {
  //           const dateValue = new Date(control.value);
  //           if (!isNaN(dateValue.getTime())) {
  //             control.setValue(dateValue, { emitEvent: false });
  //           }
  //         }
  //       }
  //     }
  //   });
  // }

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
