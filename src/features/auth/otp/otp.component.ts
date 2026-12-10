import { confirmOtp } from '@shared/models/auth/confirmOtp';
import { AuthService } from '@core/services/auth/auth.service';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ValidationMessagesComponent } from '../../../shared/validation-message/validation-message.component';
import { AlertService } from '@core/services/shared/alert.service';
import { TranslateModule } from '@ngx-translate/core';
import { interval, Subscription, takeWhile } from 'rxjs';
import { CustomValidators } from '@shared/validators/custom-validators';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';

@Component({
  selector: 'app-otp',
  imports: [
    InputTextModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    TranslateModule,
    RouterModule,
  ],
  templateUrl: './otp.component.html',
  styleUrl: './otp.component.scss',
})
export class OtpComponent {
  model: confirmOtp = new confirmOtp();
  remainingTime = VERIFICATION_ENUM.TIME;
  timerText = '';
  isCounting = false;
  timerSub!: Subscription;
  declare form: FormGroup<any>;
  email!: string;
  otpType!: Number;
  //#region  Dependency services
  router = inject(Router);
  alertsService = inject(AlertService);
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  activatedRoute = inject(ActivatedRoute);
  //#endregion
  ngOnInit() {
    this.buildForm();
    this.startTimer();
    this.getEmailAndTypeOtpFromSession();
  }

  getEmailAndTypeOtpFromSession() {
    this.email = sessionStorage.getItem('emailValue') || '';
    this.otpType = Number(sessionStorage.getItem('verificationMethodOtp'));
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
  onResendClick() {
    if (this.isCounting) return;
    this.startTimer();
    this.resendOtp();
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

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.model = Object.assign(this.model, this.form.value, {
      otpType: this.otpType,
      email: this.email,
    });
    this.authService.verifyOtp(this.model).subscribe({
      next: (res) => {

          sessionStorage.setItem('otpEnteredByUser', this.model.otp);
          this.router.navigate(['new-password']);

      },
      error: (err: any) => {
   const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
          const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
          this.alertsService.showErrorMessage({
            messages: [translationKey],
          });      },
    });
  }
  resendOtp() {
    // if (this.form.invalid) {
    //   this.form.markAllAsTouched();
    //   return;
    // }
    const objectOfSentDataToGetOtp = {
      email: this.email,
      otpType: this.otpType,
      phone: null,
    };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {},
      error: (err: any) => {
   const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
          const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
          this.alertsService.showErrorMessage({
            messages: [translationKey],
          });      },
    });
  }

  navigateToEmailResetPassword(){
    this.router.navigate(['email-reset-password']);
  }
}
