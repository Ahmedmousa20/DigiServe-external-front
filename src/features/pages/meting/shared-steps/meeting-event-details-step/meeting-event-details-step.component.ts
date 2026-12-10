import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-meeting-event-details-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, ValidationMessagesComponent,InputTextModule],
  templateUrl: './meeting-event-details-step.component.html',
})
export class MeetingEventDetailsStepComponent implements OnInit, FormWizardStepComponent { 
  @Input() form!: FormGroup;
  @Input() stepper!: StepperApi;

  ngOnInit(): void {
    // Initialization logic for speakers step
  }
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
}
