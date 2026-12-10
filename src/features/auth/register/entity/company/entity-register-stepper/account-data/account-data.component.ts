import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmEditNumberComponent } from './confirm-edit-number/confirm-edit-number.component';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { ButtonModule } from 'primeng/button';
import { ValidationMessagesComponent } from '../../../../../../../shared/validation-message/validation-message.component';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { CancelModalComponent } from '../cancel-modal/cancel-modal.component';

@Component({
  selector: 'app-account-data',
  imports: [
    InputTextModule,
    ReactiveFormsModule,
    ButtonModule,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './account-data.component.html',
  styleUrl: './account-data.component.scss',
})
export class AccountDataComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  dialog = inject(MatDialog);
  matDialog = inject(MatDialog);
  openDialog(): void {
    const dialogRef = this.dialog.open(ConfirmEditNumberComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
  form!: FormGroup;
  linkedAccountList: any;
  // verifiedPhoneForEntityRegisteriation: any;
  companyRegisteredList: any;
  private fb = inject(FormBuilder);
  inquiryStore = inject(InquiryStore);
  languageService = inject(LanguageService);
  getArAndEnProprety = this.languageService.getArAndEnProprety;
  verifiedPhoneForEntityRegisteriation = this.inquiryStore.verifiedPhone;

  loadinglinkedAccountListData() {
    this.linkedAccountList = this.inquiryStore.data();
    this.linkedAccountList = this.linkedAccountList?.linkedAccount;
  }
  loadingCompanyData() {
    this.companyRegisteredList = this.inquiryStore.data();
    this.companyRegisteredList = this.companyRegisteredList?.linkedAccount?.company;
  }
  ngOnInit() {
    this.buildForm();
    this.patchingValuToLoadInInit();
    this.loadinglinkedAccountListData();
  }
  //#region building form
  buildForm() {
    this.form = this.fb.group({
      websiteUrl: ['', [CustomValidators.pattern('URL')]],
    });
  }
  get websiteUrlControl() {
    return this.form.get('websiteUrl') as FormControl;
  }
  //#endregion

  //#region helper
  getCurrentLanguage(): string {
    return this.languageService.getCurrentLanguage();
  }

  getLocalizedValueArAndEn(item: any, baseProperty: string): any {
    const isEnglish = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    const propName = isEnglish ? baseProperty : `${baseProperty}Ar`;
    return item[propName];
  }
  //#endregion

  setDataToStore() {
    const currentData = this.inquiryStore.data();
    this.inquiryStore.setData({
      linkedAccounts: {
        ...currentData.linkedAccount,
        company: {
          ...currentData.linkedAccount?.company,
          ...this.form.value,
        },
      },
    });
  }
  patchingValuToLoadInInit() {
    this.form.patchValue({
      websiteUrl: this.inquiryStore.data()?.linkedAccount?.company?.websiteUrl,
    });
  }
  nextStep() {
     if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.setDataToStore();
    this.inquiryStore.nextStep();
  }
  prevStep() {
    this.setDataToStore();
    this.inquiryStore.prevStep();
  }
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
  }
    openDialogOnCancel(): void {
    const dialogRef = this.dialog.open(CancelModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
