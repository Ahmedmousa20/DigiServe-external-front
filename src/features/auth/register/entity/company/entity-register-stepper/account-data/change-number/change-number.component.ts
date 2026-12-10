import { InquiryStore } from '@core/state/company-inquiry.store';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { GenericVerificationModal } from '../../../../../../../../shared/generic-verification-component/generic-verification-component.component';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '@core/abstracts/base-components/confirmation-dialog/confirmation-dialog.component';
import { MESSAGE_TYPE_VERIFICATION_ENUM } from '@core/enums/message-type-verification-enum';
import { AlertService } from '@core/services/shared/alert.service';
import { TranslateModule } from '@ngx-translate/core';
import { GenericAstricComponent } from '../../../../../../../../shared/generic-astric/generic-astric.component';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { ToastService } from '@core/services/shared/toast.service';

@Component({
  selector: 'app-change-number',
  imports: [
    InputTextModule,
    ReactiveFormsModule,
    TranslateModule,
    GenericAstricComponent,
    ValidationMessagesComponent,
  ],
  templateUrl: './change-number.component.html',
  styleUrl: './change-number.component.scss',
})
export class ChangeNumberComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  fb = inject(FormBuilder);
  declare form: FormGroup<any>;
  private dialog = inject(MatDialog);
  confirmationDialogRef!: DialogRef<ConfirmationDialogComponent>;
  inquiryStore = inject(InquiryStore);
  alertService = inject(AlertService);
  toastService = inject(ToastService);

  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };

  ngOnInit(): void {
    this.buildForm();
  }
  buildForm() {
    this.form = this.fb.group({
      phoneNumber: ['', [Validators.required]],
    });
  }
  get phoneNumberControl() {
    return this.form.get('phoneNumber') as FormControl;
  }

  languageService = inject(LanguageService);
  localStorageService = inject(LocalStorageService);
  MESSAGE_TYPE_VERIFICATION_ENUM = MESSAGE_TYPE_VERIFICATION_ENUM;
  dialogRef = inject(DialogRef);
  close() {
    this.dialogRef.close();
  }

  openPhoneVerification(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const objectOfSentDataToGetOtp = {
      email: null,
      otpType: VERIFICATION_ENUM.PHONE,
      phone: this.form.get('phoneNumber')?.value,
      messageType: MESSAGE_TYPE_VERIFICATION_ENUM.VERIFY_PHONENUMBER,
    };
    const dialogRef = this.dialog.open(GenericVerificationModal, {
       autoFocus: false,
      ...this.dialogSize,
      data: {
        type: VERIFICATION_ENUM.PHONE,
        phone: this.form.get('phoneNumber')?.value,
        isPublic: true,
        messageType: MESSAGE_TYPE_VERIFICATION_ENUM.VERIFY_PHONENUMBER,
      },
    });

    dialogRef.afterClosed().subscribe((verifiedPhone: string | undefined) => {
      if (verifiedPhone) {
        this.dialogRef.close();
        this.toastService.show('success', 'COMMON.SUCCESS_DETAIL_FOR_PHONE_CHANGE' , 'COMMON.SAVED_SUCCESSFULLY');
        this.inquiryStore.setVerifiedPhone(this.form.get('phoneNumber')?.value);
        this.localStorageService.set(
          LOCALSTORAGE_ENUM.PHONE_NUMBER,
          this.form.get('phoneNumber')?.value
        );
      }
    });
  }
}
