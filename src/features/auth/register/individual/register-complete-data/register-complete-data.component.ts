import { Component, computed, inject, OnInit, ViewChild, effect } from '@angular/core';
import { RegisterNotSaudiComponent } from './register-first-step/register-not-saudi/register-not-saudi.component';
import { RegisterTermsConditionsComponent } from './register-terms-conditions/register-terms-conditions.component';
import { RegisterVerifyComponent } from './register-verify/register-verify.component';
import { ButtonModule } from 'primeng/button';
import { StepperModule } from 'primeng/stepper';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { registerUser, setRegisterUser } from '@core/state/register.store';
import { AuthService } from '@core/services/auth/auth.service';
import { userProfile } from '@shared/models/features/Login/Profile';
import { AlertService } from '@core/services/shared/alert.service';
import { TranslateModule, TranslatePipe } from '@ngx-translate/core';
import { catchError, filter, first, map, Observable, of, takeUntil, tap, throwError } from 'rxjs';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { ConfirmationService } from '@core/services/shared/confirmation.service';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';

@Component({
  selector: 'app-register-complete-data',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RegisterNotSaudiComponent,
    RegisterTermsConditionsComponent,
    RegisterVerifyComponent,
    ButtonModule,
    StepperModule,
    TranslatePipe,
    TranslateModule,
  ],
  templateUrl: './register-complete-data.component.html',
  styleUrl: './register-complete-data.component.scss',
})
export class RegisterCompleteDataComponent implements OnInit {

  // #region injects
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);
  alertsService = inject(AlertService);
  confirmationService = inject(ConfirmationService);

  // #endregion

  // #region variables
  currentStep = 1;
  @ViewChild(RegisterNotSaudiComponent)
  registerNotSaudiComp!: RegisterNotSaudiComponent;
  termsAccepted = false;
  registerModel = new userProfile();
  private localStorageService = inject(LocalStorageService);

  // #endregion

  // #region methods
  // Check if a step is completed (current step is greater than the step number)
  isStepCompleted(stepNumber: number): boolean {
    return this.currentStep > stepNumber;
  }

  // ✅ Step 1 validity — reactive to signal store
  isStep1Valid = computed(() => {
    const user = registerUser();
    if (!user) return false;
    const baseValid =
      !!user.nationalId &&
      !!user.fullNameAr &&
      !!user.fullNameEn &&
      !!user.birthDate &&
      !!user.nationalityId &&
      !!user.regionId &&
      !!user.cityId &&
      !!user.password &&
      !!user.confirmPassword;

    // Non-Saudi — skip them
    return baseValid;
  });
  onNextStep1() {
    const form = this.registerNotSaudiComp?.personalForm;

    // The already-registered check on the national id may still be in flight; decide once it
    // settles instead of treating a pending form as invalid.
    if (form?.pending) {
      form.statusChanges
        .pipe(first((status) => status !== 'PENDING'))
        .subscribe(() => this.onNextStep1());
      return;
    }

    if (form?.valid) {
      this.navigateToStep(2);
    } else {
      this.focusFirstInvalidField(form);
    }
  }

  onNextStep2(verifyComponent: RegisterVerifyComponent) {
    const form = verifyComponent?.verifyForm;
    if (
      form?.valid &&
      (verifyComponent.emailVerified() || verifyComponent.phoneVerified())
    ) {
      this.navigateToStep(3);
    } else {
      this.focusFirstInvalidField(form);
    }
  }
  focusFirstInvalidField(form: FormGroup) {
    if (!form) return;

    // Mark all controls as touched to trigger validation messages
    form.markAllAsTouched();

    // Scroll to and focus on the first invalid control in the form
    const formElement = document.querySelector('form');
    if (!formElement) return;

    const invalidElement = formElement.querySelector(
      'input.ng-invalid, select.ng-invalid, textarea.ng-invalid'
    ) as HTMLElement | null;

    if (invalidElement) {
      invalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      invalidElement.focus({ preventScroll: true });
    }
  }

  ngOnInit(): void {
    // ✅ Restore current step from route
    this.route.params.subscribe((params) => {
      const step = +params['stepNumber'] || 1;
      this.currentStep = step >= 1 && step <= 3 ? step : 1;
    });
  }

  // ✅ Step navigation keeps store data alive
  navigateToStep(step: number) {
    this.currentStep = step;
    this.router.navigate(['/register-complete-data/step', step]);
  }

  onCancel() {
    const dialogRef = this.confirmationService.open({
      icon: 'warning',
      messages: ['COMMON.CONFIRM_CANCELLATION'],
      confirmText: 'COMMON.OK',
      cancelText: 'COMMON.CANCEL',
        });

      dialogRef
      .afterClosed()
      .subscribe((result: DIALOG_ENUM) => {
        if (result && result == DIALOG_ENUM.OK) {
          this.router.navigate(['/']);
          registerUser.set(null);
        }
      });
  }

  onTermsChange(value: boolean) {
    this.termsAccepted = value;
  }

  completeRegistration() {
    const user = registerUser();
    if (user && user.termsAccepted) {
      // not need in backend
      delete user.phoneVerified;
      delete user.emailVerified;
      this.registerOrUpdateUser().subscribe({
        next: (res: any) => {
          const successObject = {
            messages: [
              'INDIVIDUAL_REGISTER.REGISTRATION_COMPLETED_SUCCESSFULLY',
              'INDIVIDUAL_REGISTER.REGISTRATION_SUCCESS_BODY'
            ]
          };
          this.alertsService.showSuccessMessage(successObject);

          this.router.navigate(['/home-individual']);
        },
      });
    }
  }

  // The register response does not always echo back every account field, so prefer what the
  // API returned and fall back to what the user typed. Blank counts as missing, not as a value.
  private firstFilled(fromApi?: string | null, fromForm?: string | null): string | null {
    const value = fromApi?.trim() ? fromApi : fromForm;
    return value?.trim() ? value : null;
  }

  private registerOrUpdateUser(): Observable<void> {
    const user = registerUser();
    if (!user) return of(void 0);
    const { termsAccepted, ...payload } = user;
    return this.authService.register(payload as userProfile).pipe(
      tap((res: any) => {
        // this.userRegistered.set(true);
        if (res?.data.id) {
          const updated = Object.assign(user, { id: res.data.id });
          setRegisterUser(updated);
          // Account-manager data the user typed in the stepper. The entity-registration steps
          // read these back from storage, so fall back to what was entered whenever the
          // register response leaves a field out (or returns it blank).
          this.localStorageService.set(
            LOCALSTORAGE_ENUM.FULLNAME,
            this.firstFilled(res.data?.fullName, user.fullNameEn)
          );
          this.localStorageService.set(
            LOCALSTORAGE_ENUM.FULLNAME_AR,
            this.firstFilled(res.data?.fullNameAr, user.fullNameAr)
          );
          this.localStorageService.set(
            LOCALSTORAGE_ENUM.LINKED_ACCOUNTS,
            res.data?.linkedAccounts ?? []
          );
          this.localStorageService.set(
            LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT,
            res.data?.currentLinkedAccount ?? null
          );
          this.localStorageService.set(LOCALSTORAGE_ENUM.STILL_LOGED_IN, true);
          this.localStorageService.set(
            LOCALSTORAGE_ENUM.PHONE_NUMBER,
            this.firstFilled(res.data?.phoneNumber, user.phoneNumber)
          );
          this.localStorageService.set(
            LOCALSTORAGE_ENUM.EMAIL,
            this.firstFilled(res.data?.email, user.email)
          );

        }
      }),
      catchError((error) => {
        console.error('⚠️ Registration failed:', error);

        // The backend names the exact failure (national id / email / phone already registered,
        // password rule, ...) in messageKey, so never guess one from the status code.
        const messageKey = error?.error?.error?.messageKey || 'ERROR_MESSAGE';
        // Add COMMON prefix if not already present
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;
        this.alertsService.showErrorMessage({
          messages: [translationKey]
        });

        return throwError(() => error);
      }),
      map(() => void 0)
    );
  }

  focusTermsSection() {
    const termsElement = document.querySelector('#terms-conditions') as HTMLElement | null;
    if (termsElement) {
      termsElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      termsElement.focus({ preventScroll: true });
    }

    this.alertsService.showErrorMessage({
      messages: ['INDIVIDUAL_REGISTER.ACCEPT_TERMS_FIRST'],
    });
  }
}
