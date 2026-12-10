import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { GenericVerificationModal } from '@shared/generic-verification-component/generic-verification-component.component';
import { MatDialog } from '@angular/material/dialog';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { MESSAGE_TYPE_VERIFICATION_ENUM } from '@core/enums/message-type-verification-enum';
import { NgClass } from '@angular/common';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

@Component({
  selector: 'app-verify-data',
  imports: [InputTextModule, ButtonModule, TranslateModule, ReactiveFormsModule],
  templateUrl: './verify-data.component.html',
  styleUrl: './verify-data.component.scss',
})
export class VerifyDataComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  isGovernmental = false;
  companyRegisteredList: any;
  dataOfEntityTypeObject: any;
  isVerifiedButton = false

  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  //#endregion
  //#region Dependencies
  store = inject(InquiryStore);
  private dialog = inject(MatDialog);

  //#endregion
  ngOnInit(): void {
    debugger;
    this.isGovernmental = this.store.TypeOfEnterdEstablishmentType().isGovernmental;
    debugger;
    if (!this.isGovernmental) {
      this.loadingCompanyData();
      this.patchFormValueInCaseNonGovermental();
    }
    this.listenToEmailChanges();
    this.isVerifiedButton =   this.form.get('isVerified')?.value ;
  }
  loadingCompanyData() {
    debugger;
    this.companyRegisteredList = this.store.data();
    this.companyRegisteredList = this.companyRegisteredList?.linkedAccount?.company;
    console.log(this.companyRegisteredList);
  }
  patchFormValueInCaseNonGovermental() {
    this.form.patchValue(
      {
        email: this.companyRegisteredList?.email,
      },
      { emitEvent: false }
    );
    this.form.get('email')?.disable();
  }
  makeInputisVerifiedTrue() {
    this.form.patchValue(
      {
        isVerified: true,
      },
      { emitEvent: false }
    );
 this.form.get('isVerified')?.setValue(true)
  }
  openPhoneVerification(): void {
    debugger;
    const dialogRef = this.dialog.open(GenericVerificationModal, {
      autoFocus: false,
      ...this.dialogSize,
      data: {
        type: VERIFICATION_ENUM.EMAIL,
        phone: null,
        email: this.form.get('email')?.value,
        isPublic: true,
        messageType: MESSAGE_TYPE_VERIFICATION_ENUM.VERIFY_EMAIL,
      },
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      debugger;
      if (res) {
        this.makeInputisVerifiedTrue();
       this.form.get('isVerified')?.disabled;
        console.log(res);
      }
    });
  }
  listenToEmailChanges() {
    const emailControl = this.form.get('email');

    emailControl?.valueChanges.subscribe((value) => {
      debugger;
      // if user changes email after verification
      if (this.form.get('isVerified')?.value == true) {
        this.form.patchValue(
          {
            isVerified: false,
          },
          { emitEvent: false }
        );
      }
    });
  }
  get isVerifyButtonDisabled(): boolean {
  return this.form.get('isVerified')?.value == true;
}
  //#endregion
  async beforeNext(): Promise<boolean> {
    debugger;
    if (this.isGovernmental == true && this.form.get('isVerified')?.value !== true) {
       this.dialog.open(GenericModalAlertComponent, {
              width: '400px',
              data: {
                title: 'INFORMATIVE.SORRY',
                message: 'REST_PASSWORD.PLEASE_VERIFY',
              },
            });
      return false;
    }
    return true;
  }
}
