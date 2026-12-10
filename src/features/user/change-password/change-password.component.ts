import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Breadcrumb } from 'primeng/breadcrumb';
import { MenuItem, SharedModule } from 'primeng/api';
import { RouterLink } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { ValidationMessagesComponent } from '../../../shared/validation-message/validation-message.component';
import { TranslateModule } from '@ngx-translate/core';
import { ProfileService } from '@core/services/Login/Profile.service';
import { AlertService } from '@core/services/shared/alert.service';
@Component({
  selector: 'app-change-password',
  imports: [
    CommonModule,
    Breadcrumb,
    InputTextModule,
    ButtonModule,
    PasswordModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    TranslateModule,
    RouterLink,
    SharedModule,
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
})
export class ChangePasswordComponent {
  //#region variables
  breadcrumbs: MenuItem[] | undefined;
  form!: FormGroup;
  //#endregion
  home: MenuItem | undefined;
  //#region injects
  fb = inject(FormBuilder);
  service = inject(ProfileService);
  alertsService = inject(AlertService);

  //#endregion

  ngOnInit() {
    this.buildForm();
    this.breadcrumbs = [
      { label: 'breadcrumbs.home', routerLink: '/entity-home' },
      { label: 'USER_MENU.CHANGE_PASSWORD' },
    ];
  }

  buildForm() {
    this.form = this.fb.group(
      {
        oldPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, CustomValidators.pattern('PASSWORD'), Validators.maxLength(20)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: [this.matchPasswordsValidator.bind(this)] }
    );
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.service.changePassword(this.form.value).subscribe({
      next: (res) => {
        this.alertsService.showSuccessMessage({
          messages: ['CHANGE_PASSWORD.PASSWORD_CHANGED_SUCCESSFULLY'],
        });
        this.form.reset();
      },
      error: (error) => {
        const messageKey = error?.messageKey;
        this.alertsService.showErrorMessage({
          messages: ['COMMON.' + messageKey],
        });
      },
    });
  }

  get oldPasswordControl() {
    return this.form.get('oldPassword') as FormControl;
  }

  get newPasswordControl() {
    return this.form.get('newPassword') as FormControl;
  }

  get confirmPasswordControl() {
    return this.form.get('confirmPassword') as FormControl;
  }

  //#region helpers
  private matchPasswordsValidator(group: AbstractControl): ValidationErrors | null {
    const pass = group.get('newPassword')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass && confirm && pass === confirm ? null : { passwordsNotMatch: true };
  }

  //#endregion
}
