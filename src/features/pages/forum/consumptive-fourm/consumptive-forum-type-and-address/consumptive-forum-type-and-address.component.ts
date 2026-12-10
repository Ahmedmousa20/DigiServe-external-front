import { Component, OnInit } from '@angular/core';
import { TypeAndAddress2Component } from '../../shared/type-and-address2/type-and-address2.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-consumptive-forum-type-and-address',
  imports: [
    TypeAndAddress2Component
  ],
  templateUrl: './consumptive-forum-type-and-address.component.html',
  styleUrl: './consumptive-forum-type-and-address.component.scss'
})
export class ConsumptiveForumTypeAndAddressComponent implements OnInit , FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  ngOnInit(): void {
    
  }
}
