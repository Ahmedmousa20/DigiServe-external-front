import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { SummaryInformativeModificationStore } from '@core/state/summary-informative-modification.store';
import { TranslateModule } from '@ngx-translate/core';
import {
  FormWizardStepComponent,
  GuardResult,
  StepperApi,
  WizardStepComponent,
} from '@shared/components/stepper';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';
import { DeclarationModel } from '@shared/models/features/exhibition/informative-modification/declaration-model';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';

@Component({
  selector: 'app-summary-declaration-step',
  imports: [ReactiveFormsModule, DatePipe, TranslateModule],
  templateUrl: './summary-declaration-step.component.html',
  styleUrl: './summary-declaration-step.component.scss',
})
export class SummaryDeclarationStepComponent implements WizardStepComponent {
  form!: FormGroup;
  summaryData: any;
  financialAmount = 0;
  modificationData: any;
  dialog = inject(MatDialog);
  summaryInformativeModificationStore = inject(SummaryInformativeModificationStore);
  languageService = inject(LanguageService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  currentLanguage = this.languageService.translateService.currentLang;

  constructor(
    private fb: FormBuilder,
    public model: InformativeModification,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.modificationData = this.activatedRoute.snapshot.data['modificationContext'];
    this.summaryData = this.summaryInformativeModificationStore.summary();
    this.calculateFinalFeesOfModification();
    console.log(this.summaryInformativeModificationStore.summary()); // { region, city, location, issueDateHijri, dueDateHijri }
  }
  declare stepper: StepperApi;
  calculateFinalFeesOfModification() {
    this.financialAmount =
      (this.summaryData.isDateChanged == true
        ? PaymentSalaryServicesEnum.INFORMATIVE_MODIFICATION_DATE
        : 0) +
      (this.summaryData.isPlaceChanged == true
        ? PaymentSalaryServicesEnum.INFORMATIVE_MODIFICATION_PLACE
        : 0);
  }

  isValid?(): GuardResult {
    throw new Error('Method not implemented.');
  }
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  
  openTermsAndConditions(): void {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent as any, this.dialogSize);

    dialogRef.afterClosed().subscribe((result: boolean) => {
      this.form.get('isTermsAndConditions')?.setValue(!!result);
    });
  }
}
