import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ButtonModule } from 'primeng/button';
import { TranslateModule } from '@ngx-translate/core';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-terms-and-conditions',
  imports: [ButtonModule, TranslateModule, ReactiveFormsModule],
  templateUrl: './terms-and-conditions.component.html',
  styleUrl: './terms-and-conditions.component.scss'
})
export class EntitySharedTermsAndConditionsComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;

  ngOnInit(): void {
  }

}
