import { AuthService } from '@core/services/auth/auth.service';
import { AlertService } from '@core/services/shared/alert.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { ValidationMessagesComponent } from '../../../shared/validation-message/validation-message.component';
import { GenericAstricComponent } from '../../../shared/generic-astric/generic-astric.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-email-reset-password',
  imports: [InputText, ValidationMessagesComponent, ReactiveFormsModule, GenericAstricComponent,TranslateModule],
  templateUrl: './email-reset-password.component.html',
  styleUrls: ['./email-reset-password.component.scss'],
})
export class EmailResetPasswordComponent {
  fb = inject(FormBuilder);
  router = inject(Router);
  authService = inject(AuthService);
  alertsService = inject(AlertService);

  form!: FormGroup;

  ngOnInit() {
    this.buildForm();
  }

  buildForm() {
    this.form = this.fb.group({
      email: ['', [Validators.required, CustomValidators.pattern('EMAIL')]],
    });
  }

  get emailControl() {
    return this.form.get('email') as FormControl;
  }
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const objectOfSentDataToGetOtp = {
      email: this.emailControl.value,
      otpType: Number(sessionStorage.getItem('verificationMethodOtp')),
      phone: null
    };
    this.authService.sendEmailOrPhoneToGetOtp(objectOfSentDataToGetOtp).subscribe({
      next: (res: any) => {
        sessionStorage.setItem('emailValue', this.emailControl.value);
        this.router.navigate(['otp']);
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
    navigateToforgetPassword(){
    this.router.navigate(['forget-password']);
  }
}
