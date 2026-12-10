import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { Component, computed, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { StepperModule } from 'primeng/stepper';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CheckEntityComponent } from './check-entity/check-entity.component';
import { AddressComponent } from './address/address.component';
import { AccountDataComponent } from './account-data/account-data.component';
import { TermsConditionsComponent } from './terms-conditions/terms-conditions.component';
import { CompleteDataComponent } from './complete-data/complete-data.component';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { CancelModalComponent } from './cancel-modal/cancel-modal.component';

@Component({
  selector: 'app-entity-register-stepper',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    StepperModule,
    AddressComponent,
    AccountDataComponent,
    TermsConditionsComponent,
    CompleteDataComponent,
    TranslateModule
  ],
  templateUrl: './entity-register-stepper.component.html',
  styleUrl: './entity-register-stepper.component.scss',
})
export class EntityRegisterStepperComponent implements OnInit {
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


  //#endregion



  ngOnInit(): void {
    console.log(this.companyRegisteredList)
    this.route.params.subscribe(params => {
      const step = Number(params['stepNumber']);
      if (step && step >= 1 && step <= 5) {
        this.inqueryStore.goToStep(step);
      } else {
        this.inqueryStore.goToStep(1);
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

  openDialogOnCancel(): void {
    const dialogRef = this.dialog.open(CancelModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }

  isStepCompleted(stepNumber: number): boolean {
    return this.currentStep() > stepNumber;
  }
}
