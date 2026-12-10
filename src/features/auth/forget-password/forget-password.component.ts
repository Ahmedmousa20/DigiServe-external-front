import { VERIFICATION_ENUM } from './../../../core/enums/verification-enum';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { AuthService } from '@core/services/auth/auth.service';
import { Router, RouterModule } from '@angular/router';
import { AlertService } from '@core/services/shared/alert.service';
import { ForgetPasswordChoiceOtp } from '@shared/models/auth/forgetPasswordChoiceOtp';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [InputTextModule, ReactiveFormsModule, RouterModule, TranslateModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss'],
})
export class ForgetPasswordComponent implements OnInit {
  model: ForgetPasswordChoiceOtp = new ForgetPasswordChoiceOtp();
  declare form: FormGroup<any>;
  VERIFICATION_ENUM = VERIFICATION_ENUM;
  selectedValueOfEnumVerification: any;

  //#region Dependency services
  authService = inject(AuthService);
  router = inject(Router);
  alertsService = inject(AlertService);
  fb = inject(FormBuilder);
  //#endregion

  //#region methods
  onVerificationChange(value: any) {
    this.selectedValueOfEnumVerification = value;
    sessionStorage.setItem('verificationMethodOtp', value);
  }

  navigateToresetPassword() {
    if (this.selectedValueOfEnumVerification == VERIFICATION_ENUM.EMAIL) {
      this.router.navigate(['email-reset-password']);
    } else if (this.selectedValueOfEnumVerification == VERIFICATION_ENUM.PHONE) {
      this.router.navigate(['mobile-reset-password']);
    } else {
      return;
    }
  }

  navigateToLogin() {
    this.router.navigate(['login']);
  }
  //#endregion

  ngOnInit() {
    this.form = this.fb.group(this.model.buildForm());
  }

  get emailControl() {
    return this.form.get('email') as FormControl;
  }

  get phoneControl() {
    return this.form.get('phoneNumber') as FormControl;
  }
}
