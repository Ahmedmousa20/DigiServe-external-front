import { Component, OnInit } from '@angular/core';
import { AttachementForumComponent } from '../../shared/attachement-forum/attachement-forum.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-consumptive-attachment',
  imports: [AttachementForumComponent],
  templateUrl: './consumptive-attachment.component.html',
  styleUrl: './consumptive-attachment.component.scss'
})
export class ConsumptiveAttachmentComponent implements OnInit , FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  ngOnInit(): void {
    
  }
}
