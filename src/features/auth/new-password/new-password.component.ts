import { VERIFICATION_ENUM } from './../../../core/enums/verification-enum';
import { ChangePassword } from '@shared/models/auth/changePassword';
import { AuthService } from '@core/services/auth/auth.service';
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ValidationMessagesComponent } from '../../../shared/validation-message/validation-message.component';
import { ProfileService } from '@core/services/Login/Profile.service';
import { AlertService } from '@core/services/shared/alert.service';
import { TranslateModule } from '@ngx-translate/core';
import { PasswordModule } from 'primeng/password';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';

@Component({
  selector: 'app-new-password',
  imports: [
    InputTextModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    TranslateModule,
    RouterModule,
    PasswordModule,
    AutoFocusInvalidDirective
  ],
  templateUrl: './new-password.component.html',
  styleUrl: './new-password.component.scss',
})
export class NewPasswordComponent {
  model: ChangePassword = new ChangePassword();
  fb = inject(FormBuilder);
  declare form: FormGroup<any>;
  authService = inject(AuthService);
  activatedRoute = inject(ActivatedRoute);
  profileService = inject(ProfileService);
  alertsService = inject(AlertService);
  router = inject(Router);
  email!: string;
  otpType!: Number;
  phone!: string;
  otpEnteredByUser!: string;
  VERIFICATION_ENUM = VERIFICATION_ENUM;

  getEmailAndTypeOtpFromSession() {
    this.email = sessionStorage.getItem('emailValue') || '';
    this.otpType = Number(sessionStorage.getItem('verificationMethodOtp'));
    this.phone = sessionStorage.getItem('phoneValue') || '';
    this.otpEnteredByUser = sessionStorage.getItem('otpEnteredByUser') || '';
  }

  ngOnInit() {
    this.email = sessionStorage.getItem('reset-email')!;
    this.buildForm();
    this.getEmailAndTypeOtpFromSession();
  }

  removingAllSession() {
    sessionStorage.removeItem('emailValue');
    sessionStorage.removeItem('verificationMethodOtp');
    sessionStorage.removeItem('otpEnteredByUser');
  }

  buildForm() {
    this.form = this.fb.group(this.model.buildForm(), {
      validators: this.passwordsMatchValidator(),
    });
  }

  prepareModel() {
    this.model = Object.assign(this.model, { ...this.form.value });
  }

  get newPasswordControl() {
    return this.form.get('newPasword') as FormControl;
  }

  get confirmPasswordControl() {
    return this.form.get('confirmedNewPassword') as FormControl;
  }
  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.prepareModel();
    if (VERIFICATION_ENUM.EMAIL == Number(sessionStorage.getItem('verificationMethodOtp'))) {
      this.model = Object.assign(this.model, this.form.value, {
        otpType: this.otpType,
        email: this.email,
        otp: this.otpEnteredByUser,
      });
    } else {
      this.model = Object.assign(this.model, this.form.value, {
        otpType: this.otpType,
        phone: this.phone,
        otp: this.otpEnteredByUser,
      });
    }
    this.authService.resetPassword(this.model).subscribe({
      next: (res) => {
        this.removingAllSession();
        this.alertsService.showSuccessMessage({
          messages: ['CHANGE_PASSWORD.PASSWORD_CHANGED_SUCCESSFULLY'],
        });
        setTimeout(() => {
          this.router.navigate(['login']);
        }, 2000);
      },
      error: (err: any) => {},
    });
  }

  //#region helpers
  private passwordsMatchValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const newPwd = group.get('newPasword')?.value;
      const confirm = group.get('confirmedNewPassword')?.value;
      return newPwd === confirm ? null : { passwordMismatch: true };
    };
  }
  //#endregion

  navigateToLogin() {
    this.router.navigate(['login']);
  }
}
