import { Component, inject, Input } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { AuthService } from '@core/services/auth/auth.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Subscription, interval, takeWhile } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '../../../../../../../shared/validation-message/validation-message.component';
import { MESSAGE_TYPE } from '@core/enums/message-type-enum';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { SYSTEM_SETTING_ENUM } from '@core/enums/system-setting-enum';

@Component({
  selector: 'app-register-verify-phone-modal',
  imports: [
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    TabsModule,
    TableModule,
    PaginatorModule,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './register-verify-phone-modal.component.html',
  styleUrl: './register-verify-phone-modal.component.scss',
})
export class verifyPhoneModalComponent {
  //#region variables handle timer for resend
  declare remainingTime: number;
  timerText = '';
  isCounting = false;
  timerSub!: Subscription;
  //#endregion
  form!: FormGroup;
  @Input() type!: VERIFICATION_ENUM;
  VERIFICATION_ENUM = VERIFICATION_ENUM;
  direction!: LAYOUT_DIRECTION_ENUM;
  //#region  Dependency services
  languageService = inject(LanguageService);
  dialogRef = inject(MatDialogRef);
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  systemSettingService = inject(SystemSettingsService);
  data = inject(DIALOG_DATA, { optional: true }) as {
    type: VERIFICATION_ENUM;
    email: any;
    phone: any;
  };
  //#endregion
  ngOnInit() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;

    if (this.data?.type !== undefined) {
      this.type = this.data.type;
    }
    this.resetRemainingTime();
    this.generateOtpToPhoneOrEmail();
    this.buildForm();
    this.startTimer();
  }
  resetRemainingTime() {
    this.systemSettingService.getById(SYSTEM_SETTING_ENUM.RESEND_OTP).subscribe((res: any) => {
      if (res?.settingValue) {
        this.remainingTime = +res?.settingValue;
      }
    });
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
    this.resetRemainingTime();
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
  onResendClick() {
    if (this.isCounting) return;
    this.startTimer();
    this.resendOtp();
  }
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const objectOfSentDataToGetOtp = {
      email: null,
      phone: this.data?.phone,
      otpType: this.type,
      otp: this.otpControl.value,
      messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
    };

    this.authService.verifyOtp(objectOfSentDataToGetOtp).subscribe({
      next: () => {
        this.dialogRef.close(DIALOG_ENUM.OK);
      },
    });
  }
  resendOtp() {
    const objectOfSentDataToGetOtp = {
      email: null,
      otpType: this.type,
      phone: this.data?.phone,
      messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
    };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {},
      error: (err: any) => {},
    });
  }

  generateOtpToPhoneOrEmail() {
    const objectOfSentDataToGetOtp = {
      email: null,
      phone: this.data?.phone,
      otpType: this.type,
      messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
    };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {},
      error: (err: any) => {
        this.dialogRef.close();
      },
    });
  }
}
