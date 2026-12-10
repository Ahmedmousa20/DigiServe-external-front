import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CheckboxModule } from 'primeng/checkbox';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { Visa } from '@shared/models/features/visa/visa';

@Component({
  selector: 'app-request-summary',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, TranslateModule, CheckboxModule],
  templateUrl: './visa-summary.component.html',
})
export class VisaSummaryComponent implements OnInit, FormWizardStepComponent {
  @Input() form!: FormGroup;
  @Input() stepper!: StepperApi;
  model: any;
  visaInputs!: any;
  ngOnInit(): void {
    console.log(this.form.value);
    this.loadModelFromApi();
    this.loadSummaryData();
  }
  //#region load data of base request of service
  loadModelFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.visa) {
      this.model = list.visa;
    }
  }
 loadSummaryData(): void {
    this.visaInputs= this.stepper?.valueOf('visa-certification-details');
  }
  //#endregion
  dialog = inject(MatDialog);
  activatedRoute = inject(ActivatedRoute);
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  //#region Handle Forms
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#endregion
  openTermsAndConditions(): void {
    const dialogRef = this.dialog.open(TermsConditionsModalComponent as any, this.dialogSize);

    dialogRef.afterClosed().subscribe((result: boolean) => {
      this.form.get('conditionsAndTermsApproval')?.setValue(!!result);
    });
  }
}
