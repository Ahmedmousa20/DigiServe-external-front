import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';

@Component({
  selector: 'app-meeting-attendence-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './meeting-attendence-step.component.html',
  styleUrl: './meeting-attendence-step.scss',
})
export class MeetingAttendenceStepComponent implements OnInit, FormWizardStepComponent {
  @Input() form!: FormGroup;
  @Input() stepper!: StepperApi;

  ngOnInit(): void {
    // Initialization logic for attendance step
  }

  async beforeNext(): Promise<boolean> {
    this.form.markAllAsTouched();
    return this.form.valid;
  }
}
