import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelModalComponent } from '@features/auth/register/entity/company/entity-register-stepper/cancel-modal/cancel-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmEditNumberComponent } from '@features/auth/register/entity/company/entity-register-stepper/account-data/confirm-edit-number/confirm-edit-number.component';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';

@Component({
  selector: 'app-account-info',
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    TranslateModule,
    ValidationMessagesComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './account-info.component.html',
  styleUrl: './account-info.component.scss',
})
export class  EntitySharedAccountInfoComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  userData: any;
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  dialog = inject(MatDialog);
  matDialog = inject(MatDialog);
  openDialog(): void {
    const dialogRef = this.dialog.open(ConfirmEditNumberComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe(
      (result) => {
        if (result === true) {
      }

      }
    );
  }

  //#region DP
  private fb = inject(FormBuilder);
  languageService = inject(LanguageService);
  getArAndEnProprety = this.languageService.getPropretyArAndEnDynamic;
  localStorageService = inject(LocalStorageService);
  inquiryStore = inject(InquiryStore);
  //#region properties of acount data
  linkedAccountList: any;
  verifiedPhoneForEntityRegisteriation = this.inquiryStore.verifiedPhone;
  // type of acount
  isGovernmental: boolean = false;
  //#endregion
  ngOnInit() {
    this.checkTypeOfAcount();
    this.loadDataOfUser();
  }
  //#region load data
  loadDataOfUser() {
    if (this.isGovernmental) {
      this.GovernmentalUserData();
    } else {
      this.NonGovernmentalUserData();
    }
  }

  checkTypeOfAcount() {
    this.isGovernmental = this.inquiryStore.TypeOfEnterdEstablishmentType().isGovernmental;
  }
  NonGovernmentalUserData() {
    this.linkedAccountList = this.inquiryStore.data();
    this.linkedAccountList = this.linkedAccountList?.linkedAccount;
    this.userData = {
      // phoneNumber: this.linkedAccountList?.phoneNumber,
      // fullNameAr: this.linkedAccountList?.nameAr,
      // fullName: this.linkedAccountList?.name,
      // email: this.linkedAccountList?.email,

         phoneNumber: this.localStorageService.get(LOCALSTORAGE_ENUM.PHONE_NUMBER),
      fullNameAr: this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME_AR),
      fullName: this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME),
      email: this.localStorageService.get(LOCALSTORAGE_ENUM.EMAIL),
    };
  }
  GovernmentalUserData() {
    this.userData = {
      phoneNumber: this.localStorageService.get(LOCALSTORAGE_ENUM.PHONE_NUMBER),
      fullNameAr: this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME_AR),
      fullName: this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME),
      email: this.localStorageService.get(LOCALSTORAGE_ENUM.EMAIL),
    };
  }
  //#endregion

  //#region helper
  getCurrentLanguage(): string {
    return this.languageService.getCurrentLanguage();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#endregion
  openDialogOnCancel(): void {
    const dialogRef = this.dialog.open(CancelModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }

    async beforeNext(): Promise<boolean> {
      const verifiedPhone = this.inquiryStore.verifiedPhone();
      if (verifiedPhone) {
        this.form.get('phone')?.setValue(verifiedPhone, { emitEvent: false });
      }else{
      this.form.get('phone')?.setValue(this.localStorageService.get(LOCALSTORAGE_ENUM.PHONE_NUMBER), { emitEvent: false });
      }
     return true;
   }
}

