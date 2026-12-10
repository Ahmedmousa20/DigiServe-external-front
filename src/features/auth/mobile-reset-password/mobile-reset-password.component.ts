import { AuthService } from '@core/services/auth/auth.service';
import { AlertService } from '@core/services/shared/alert.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { ValidationMessagesComponent } from '../../../shared/validation-message/validation-message.component';
import { GenericAstricComponent } from '../../../shared/generic-astric/generic-astric.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-email-reset-password',
  imports: [
    InputText,
    ValidationMessagesComponent,
    ReactiveFormsModule,
    GenericAstricComponent,
    TranslateModule,
  ],
  templateUrl: './mobile-reset-password.component.html',
  styleUrl: './mobile-reset-password.component.scss',
})
export class MobileResetPasswordComponent {
  fb = inject(FormBuilder);
  router = inject(Router);
  authService = inject(AuthService);
  alertsService = inject(AlertService);
  enumDefoultLenght = CustomValidators.defaultLengths;

  form!: FormGroup;

  ngOnInit() {
    this.buildForm();
  }

  buildForm() {
    this.form = this.fb.group({
      phone: ['', [Validators.required ,CustomValidators.pattern('NUMBER_WITH_COUNTRY_CODE')]],
    });
  }
  get phoneControl() {
    return this.form.get('phone') as FormControl;
  }
  navigateToforgetPassword() {
    this.router.navigate(['forget-password']);
  }
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const objectOfSentDataToGetOtp = {
      email: null,
      otpType: Number(sessionStorage.getItem('verificationMethodOtp')),
      phone: this.phoneControl.value,
    };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {
        sessionStorage.setItem('phoneValue', this.phoneControl.value);
        this.router.navigate(['mobile-otp']);
      },
      error: (err: any) => {
        const messageKey = err?.error?.error?.messageKey || 'ERROR_MESSAGE';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertsService.showErrorMessage({
          messages: [translationKey],
        });

      },
    });
  }
}
