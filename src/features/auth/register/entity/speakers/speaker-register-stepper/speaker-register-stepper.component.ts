
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { Component, computed, inject, OnInit, ViewChild, AfterViewInit, effect } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { StepperModule } from 'primeng/stepper';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { RegisterationDetailsComponent } from './registeration-details/registeration-details.component';
import { TermsConditionsComponent } from './terms-conditions/terms-conditions.component';

@Component({
  selector: 'app-speaker-register-stepper',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    StepperModule,
    TranslateModule,
    RegisterationDetailsComponent,
    TermsConditionsComponent
  ],
  templateUrl: './speaker-register-stepper.component.html',
  styleUrl: './speaker-register-stepper.component.scss'
})
export class SpeakerRegisterStepperComponent implements OnInit, AfterViewInit {
  // currentStep: number = 1;
  companyRegisteredList: any;
  currentStep = computed(() => this.inqueryStore.currentStep());
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  //#region injections
  inqueryStore = inject(InquiryStore);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  dialog = inject(MatDialog);

  constructor() {
    effect(() => {
      this.currentStep();
      this.updateStepNumbers();
    });
  }

  //#endregion



  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const step = Number(params['stepNumber']);
      if (step && step >= 1 && step <= 3) {
        this.inqueryStore.goToStep(step);
      } else {
        this.inqueryStore.goToStep(1);
      }
    });
  }

  ngAfterViewInit(): void {
    this.updateStepNumbers();
  }

  private updateStepNumbers(): void {
    const stepNumbers = document.querySelectorAll('.p-step-number');
    const currentStepValue = this.currentStep();

    stepNumbers.forEach((element) => {
      const htmlElement = element as HTMLElement;
      const stepElement = element.closest('.p-step') as HTMLElement;
      const stepValue = parseInt(stepElement?.getAttribute('ng-reflect-value') || '0', 10);

      // Reset classes first
      htmlElement.classList.remove('completed-step');

      if (stepValue === currentStepValue) {
        // Current step: show number with green background and white text
        htmlElement.textContent = String(stepValue);
        htmlElement.style.color = '#ffffff';
        htmlElement.style.backgroundColor = '#074d31';
      } else if (stepValue < currentStepValue) {
        // Completed steps: show checkmark with green background and white text
        htmlElement.innerHTML = '✓';
        htmlElement.style.color = '#ffffff';
        htmlElement.style.backgroundColor = '#074d31';
        htmlElement.classList.add('completed-step'); // Add class for completed steps
      } else {
        // Future steps: show number with gray background and gray text (CSS default)
        htmlElement.textContent = String(stepValue);
        htmlElement.style.color = '';
        htmlElement.style.backgroundColor = '';
      }
    });
  }

  // navigateToStep(step: number): void {
  //   this.currentStep = step;
  //   this.router.navigate(['/register-company/step', step]);
  // }
  navigateToStep(step: number) {
    this.inqueryStore.goToStep(step);
    this.router.navigate(['/register-company/step', step]);
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }

  completeRegistration(): void {
    console.log('Company registration completed');
    // يمكنك التوجيه لصفحة النجاح
    this.router.navigate(['/registration-success']);
  }
}
