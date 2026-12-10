import { Component, Input, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { AuthService } from '@core/services/auth/auth.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { ValidationMessagesComponent } from '../validation-message/validation-message.component';
import { interval, Subscription, takeWhile } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { MESSAGE_TYPE_VERIFICATION_ENUM } from '@core/enums/message-type-verification-enum';
import { MESSAGE_TYPE } from '@core/enums/message-type-enum';
import { MatDialogRef } from '@angular/material/dialog';
import { AlertService } from '@core/services/shared/alert.service';

@Component({
  selector: 'app-verification-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ValidationMessagesComponent,
    TranslateModule,
  ],
  templateUrl: './generic-verification-component.component.html',
  styleUrl: './generic-verification-component.component.scss',
})
export class GenericVerificationModal implements OnInit {
  //#region variables handle timer for resend
  remainingTime = VERIFICATION_ENUM.TIME;
  timerText = '';
  email = '';
  isCounting = false;
  timerSub!: Subscription;
  //#endregion
  form!: FormGroup;
  @Input() type!: VERIFICATION_ENUM;
  VERIFICATION_ENUM = VERIFICATION_ENUM;
  direction!: LAYOUT_DIRECTION_ENUM;
  @Input() isPublic: boolean = false;
  //#region  Dependency services
  languageService = inject(LanguageService);
  dialogRef = inject(MatDialogRef);
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  alertService = inject(AlertService);
  data = inject(DIALOG_DATA, { optional: true }) as {
    type: VERIFICATION_ENUM;
    email: any;
    phone: any;
    isPublic?: boolean;
    messageType?: MESSAGE_TYPE_VERIFICATION_ENUM;
  };
  //#endregion
  configOfMatDialog() {
    this.dialogRef.disableClose = true;
  }

  ngOnInit() {
    this.configOfMatDialog();
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;

    if (this.data?.type !== undefined) {
      this.type = this.data.type;
    }

    this.isPublic = this.data?.isPublic ?? false;

    if (this.isPublic) {
      this.generateOtpToPhoneOrEmailPublic();
    } else {
      this.generateOtpToPhoneOrEmail();
    }

    this.buildForm();
    this.startTimer();
  }

  buildForm() {
    this.form = this.fb.group({
      otp: [
        '',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.NUMBERS_MAXLENGTH),
          CustomValidators.pattern('ENG_NUMMBER_ONLY'),
        ],
      ],
    });
  }

  get otpControl() {
    return this.form.get('otp') as FormControl;
  }

  get phoneControl() {
    return this.form.get('phone') as FormControl;
  }

  close() {
    this.dialogRef.close();
  }

  startTimer() {
    // أعد ضبط العداد كل مرة تبدأ فيها
    this.remainingTime = VERIFICATION_ENUM.TIME; // 5 دقايق = 300 ثانية
    this.isCounting = true;
    this.updateTimerText();

    if (this.timerSub) this.timerSub.unsubscribe();

    this.timerSub = interval(1000)
      .pipe(takeWhile(() => this.remainingTime > 0))
      .subscribe(() => {
        this.remainingTime--;
        this.updateTimerText();

        if (this.remainingTime === 0) {
          this.isCounting = false;
          this.timerSub.unsubscribe();
        }
      });
  }

  updateTimerText() {
    const minutes = Math.floor(this.remainingTime / 60);
    const seconds = this.remainingTime % 60;
    this.timerText = `${this.pad(minutes)}:${this.pad(seconds)}`;
  }

  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }
  //#region private otp
  onResendClickPrivate() {
    if (this.isCounting) return;
    this.startTimer();

    this.resendOtp();
  }
  onSubmitPrivate() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const objectOfSentDataToGetOtp =
      this.type === VERIFICATION_ENUM.EMAIL
        ? {
            email: this.data?.email ?? null,
            phone: null,
            otpType: this.type,
            otp: this.otpControl.value,
            messageType: MESSAGE_TYPE.VERIFY_EMAIL,
          }
        : {
            email: null,
            phone: this.data?.phone,
            otpType: this.type,
            otp: this.otpControl.value,
            messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
          };

    this.authService.verifyOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {
        // handle success
      },
      error: (err: any) => {
        const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertService.showErrorMessage({
          messages: [translationKey],
        });
      },
    });
  }
  resendOtp() {
    debugger;
    // when user hits resend we shouldn't care if the OTP field is valid or not
    const objectOfSentDataToGetOtp =
      this.type === VERIFICATION_ENUM.EMAIL
        ? {
            email: this.data?.email,
            otpType: this.type,
            phone: null,
            messageType: MESSAGE_TYPE.VERIFY_EMAIL,
          }
        : {
            email: null,
            otpType: this.type,
            phone: this.data?.phone,
            messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
          };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {
        this.startTimer();
      },
      error: (err: any) => {
        const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertService.showErrorMessage({
          messages: [translationKey],
        });
      },
    });
  }
// private generate otp
  generateOtpToPhoneOrEmail() {
    const objectOfSentDataToGetOtp =
      this.type === VERIFICATION_ENUM.EMAIL
        ? {
            email: this.data?.email ?? null,
            phone: null,
            otpType: this.type,
            messageType: MESSAGE_TYPE.VERIFY_EMAIL,
          }
        : {
            email: null,
            phone: this.data?.phone,
            otpType: this.type,
            messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
          };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {},
      error: (err: any) => {
        const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertService.showErrorMessage({
          messages: [translationKey],
        });
        this.dialogRef.close();
      },
    });
  }
  //#endregion

  //#region puplic otp
  generateOtpToPhoneOrEmailPublic() {
    const objectOfSentDataToGetOtp =
      this.type === VERIFICATION_ENUM.EMAIL
        ? {
            email: this.data?.email ?? null,
            otpType: this.type,
            messageType: this.data?.messageType ?? MESSAGE_TYPE.REGISTRATION,
          }
        : {
            phone: this.data?.phone,
            otpType: this.type,
            messageType: this.data?.messageType ?? MESSAGE_TYPE.REGISTRATION,
          };
    this.authService.sendEmailOrPhoneToGetOtpPublic(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {},
      error: (err: any) => {
        // Check if the error is about phone or email already existing
        const errorMessageKey = err?.error?.error?.messageKey;
        // Show appropriate error message based on verification type
        if (errorMessageKey === 'PHONE_EXIST' || errorMessageKey === 'EMAIL_EXIST') {
          const errorMessage =
            this.type === VERIFICATION_ENUM.EMAIL
              ? 'COMMON.EMAIL_ALREADY_EXISTS'
              : 'COMMON.PHONE_ALREADY_EXISTS';
          const errorObject = { messages: [errorMessage] };
          this.alertService.showErrorMessage(errorObject);
        } else {
          const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
          const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
          this.alertService.showErrorMessage({
            messages: [translationKey],
          });
        }

        this.dialogRef.close();
      },
    });
  }
  onSubmitPublic() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const objectOfSentDataToGetOtp =
      this.type === VERIFICATION_ENUM.EMAIL
        ? {
            email: this.data?.email ?? null,
            phone: null,
            otpType: this.type,
            otp: this.otpControl.value,
            messageType: this.data?.messageType ?? MESSAGE_TYPE.REGISTRATION,
          }
        : {
            email: null,
            phone: this.data?.phone,
            otpType: this.type,
            otp: this.otpControl.value,
            messageType: this.data?.messageType ?? MESSAGE_TYPE.REGISTRATION,
          };

    this.authService.verifyOtpPublic(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {
        // handle success
        this.dialogRef.close(this.otpControl.value);
      },
      error: (err: any) => {
        const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertService.showErrorMessage({
          messages: [translationKey],
        });
        // this.dialogRef.close();
        // handle error
      },
    });
  }
  resendOtpPublic() {
    // Do not require form validity for resend
    const objectOfSentDataToGetOtp =
      this.type === VERIFICATION_ENUM.EMAIL
        ? {
            email: this.data?.email,
            otpType: this.type,
          }
        : {
            otpType: this.type,
            phone: this.data?.phone,
          };
    this.authService.sendEmailOrPhoneToGetOtpPublic(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {
        this.startTimer();
      },
      error: (err: any) => {
        const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertService.showErrorMessage({
          messages: [translationKey],
        });
      },
    });
  }
  //#endregion

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.isPublic) {
      this.onSubmitPublic();
    } else {
      this.onSubmitPrivate();
    }
  }

  onResendClick() {
    if (this.isCounting) return;
    if (this.isPublic) {
      this.resendOtpPublic();
    } else {
      this.resendOtp();
    }
  }
}
