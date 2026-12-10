import { Component, OnInit } from '@angular/core';
import { AttendanceForumComponent } from '../../shared/attendance-forum/attendance-forum.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-consumptive-forum-attendance',
  imports: [
    AttendanceForumComponent
  ],
  templateUrl: './consumptive-forum-attendance.component.html',
  styleUrl: './consumptive-forum-attendance.component.scss'
})
export class ConsumptiveForumAttendanceComponent implements OnInit , FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  ngOnInit(): void {
    
  }
}
