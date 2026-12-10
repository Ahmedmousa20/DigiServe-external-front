import { LoginModel } from './../../../../shared/models/auth/login-user';
import { PasswordModule } from 'primeng/password';
import { InputTextModule } from 'primeng/inputtext';
import { Component, inject, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@core/services/auth/auth.service';
import { Router, RouterModule } from '@angular/router';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';
import { LoginViaNafathModel } from '@shared/models/features/Login/login-via-nafath-model';
import { LanguageService } from '@core/services/shared/language.service';
import { AlertService } from '@core/services/shared/alert.service';
@Component({
  selector: 'app-nafaz',
  imports: [InputTextModule, ReactiveFormsModule, RouterModule, PasswordModule, TranslateModule],
  templateUrl: './nafaz.component.html',
  styleUrl: './nafaz.component.scss',
})
export class NafazComponent {
  //# injects
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  localStorageService = inject(LocalStorageService);
  alertService = inject(AlertService);
  router = inject(Router);
  languageService = inject(LanguageService);

  // fileds
  declare loginForm: FormGroup;

  ngOnInit() {
    this.buildForm();
  }

  buildForm() {
    this.loginForm = this.fb.group({
      nationalId: ['', [Validators.required, Validators.pattern(/^[1-4]\d{9}$/)]],
    });
  }

  // #region localization
  localize(item: any, field: string): string {
    return this.languageService.getLocalizedValueDynamic(item, field);
  }

  isArabic() {
    return this.languageService.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) === 'ar';
  }

  translate(ar: string, en: string): string {
    return this.isArabic() ? ar : en;
  }

  get idType(): 'National' | 'Resident' | 'Visitor' | 'Unknown' {
    const v = this.loginForm.get('nationalId')?.value as string;
    if (!v) return 'Unknown';
    if (v.startsWith('1')) return 'National';
    if (v.startsWith('2')) return 'Resident';
    if (v.startsWith('3') || v.startsWith('4')) return 'Visitor';
    return 'Unknown';
  }

  onNationalIdInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const digitsOnly = input.value.replace(/[^0-9]/g, '');
    if (input.value !== digitsOnly) {
      input.value = digitsOnly;
      this.loginForm.get('nationalId')?.setValue(digitsOnly, { emitEvent: false });
    }
  }

  onSubmit(): void {
    debugger;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const nationalId = this.loginForm.value['nationalId'];
    this.authService.sendCodeViaNafath(nationalId).subscribe({
      next: (response: SingleResponseData<LoginViaNafathModel>) => {
        this.router.navigate([
          'nafaz-confirmation-code',
          response.data.code,
          response.data.nationalId,
          response.data.transactionId,
        ]);
      },
      error: (error: SingleResponseData<LoginViaNafathModel>) => {
        console.log(error);
        this.alertService.showErrorMessage({
          messages: ['COMMON.NATIONAL_ID_NOT_REGISTERD'],
        });
      },
    });
  }
  goToLogin() {
    this.router.navigate(['login']);
  }
}
