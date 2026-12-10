import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  Injector,
  runInInjectionContext,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { AuthService } from '@core/services/auth/auth.service';
import { CountryService } from '@core/services/lookups/country.service';
import { userProfile } from '@shared/models/features/Login/Profile';
import { Observable, of, tap, catchError, throwError, map } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { registerUser, setRegisterUser, updateRegisterUser } from '@core/state/register.store';
import { CustomValidators } from '@shared/validators/custom-validators';
import { GenericVerificationModal } from '@shared/generic-verification-component/generic-verification-component.component';
import { MESSAGE_TYPE_VERIFICATION_ENUM } from '@core/enums/message-type-verification-enum';
import { AlertService } from '@core/services/shared/alert.service';
import { setRequiredForControls } from '@core/utils/general-helper';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { alreadyRegisteredValidator } from '../already-registered.validator';

@Component({
  selector: 'app-register-verify',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    SelectModule,
    MatDialogModule,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './register-verify.component.html',
  styleUrl: './register-verify.component.scss',
})
export class RegisterVerifyComponent {
  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);
  private countryService = inject(CountryService);
  private injector = inject(Injector);
  private alertService = inject(AlertService);

  verifyForm!: FormGroup;

  phoneVerified = signal(false);
  emailVerified = signal(false);
  userRegistered = signal(false);
  // selectedCountryCode: string = '+20';
  selectedCountryCode = signal('');
   // Regular property instead of signal
  defaultLengths = CustomValidators.defaultLengths;
  dialogSize = { width: '100%', maxWidth: '600px' };
  VERIFICATION_ENUM = VERIFICATION_ENUM;

  // Country codes list
  countryCodes: any[] = [];
  constructor() {
    // Keep form synced with global register store
  }

  ngOnInit(): void {
    this.loadCountryCodes();
    // Extract phone number and country code
    const storedPhone = registerUser()?.phoneNumber || '';
    const { countryCode, phoneDigits } = this.extractCountryCode(storedPhone);

    if (countryCode) {
      this.selectedCountryCode.set(countryCode);
    }

    // Restore verification states from store
    const user = registerUser();
    if (user) {
      this.phoneVerified.set(user.phoneVerified || false);
      this.emailVerified.set(user.emailVerified || false);
    }

    this.verifyForm = this.fb.group({
      phoneNumber: [phoneDigits, [Validators.required], [this.phoneRegisteredValidator]],
      email: [
        registerUser()?.email || '',
        [Validators.required, Validators.email],
        [this.emailRegisteredValidator],
      ],
    });

    // Setup effect after form is initialized in injection context
    runInInjectionContext(this.injector, () => {
      effect(() => {
        const user = registerUser();
        if (user && this.verifyForm) {
          const { countryCode, phoneDigits } = this.extractCountryCode(user.phoneNumber || '');
          if (countryCode) {
            this.selectedCountryCode.set(countryCode);
          }
          this.verifyForm.patchValue(
            { phoneNumber: phoneDigits, email: user.email },
            { emitEvent: false }
          );
        }
      });
    });

    const sub = this.verifyForm.valueChanges.subscribe((value) => {
      const current = registerUser();
      if (current) {
        let fullPhone = '';
        // Concatenate country code with phone for storage
        if (value.phoneNumber && value.phoneNumber.trim() !== '') {
          fullPhone = `${this.selectedCountryCode()}${value.phoneNumber}`;
        }
        setRegisterUser({ ...current, ...value, phoneNumber: fullPhone });
      }
    });

    this.destroyRef.onDestroy(() => sub.unsubscribe());
    this.checkNationalIdIsSaudi();
  }
  // fn check if nationalId dosnt start by 1 or 2
  checkNationalIdIsSaudi(): boolean {
    const nationalId = registerUser()?.nationalId || '';
    return nationalId.startsWith('1') || nationalId.startsWith('2');
  }

  private loadCountryCodes(): void {
    this.countryService.getAll().subscribe({
      next: (data: any[]) => {
        if (data && data.length > 0) {
          const mappedCountries = data.map((c: any) => {
            const countryKey = c.countryKey ? `+${c.countryKey}` : '';
            const isSaudi = countryKey === '+966' || c.name === 'Saudi Arabia';

            // Prefer nameEn if your language logic depends on it, but here we fallback:
            const name = c.name || c.nameEn || c.nameAr || '';
            const label = name ? `${name} (${countryKey})` : countryKey;

            return {
              label: label,
              code: countryKey,
              isSaudi: isSaudi,
            };
          });

          // Sort so Saudi Arabia (+966) is always the first item in the array
          mappedCountries.sort((a, b) => {
            if (a.isSaudi) return -1;
            if (b.isSaudi) return 1;
            return a.label.localeCompare(b.label); // Optional: sort the rest alphabetically
          });

          this.countryCodes = mappedCountries;

          // Optional: Force selected country code if none was extracted earlier, or just make sure it stays +966
          if (!this.selectedCountryCode()) {
            this.selectedCountryCode.set('+966');
          }
        }
      },
      error: (err: any) => console.error('Failed to load countries', err),
    });
  }

  /**
   * Extract country code from stored phone number
   */
private extractCountryCode(phone: string): { countryCode: string; phoneDigits: string } {
  if (!phone) {
    return { countryCode: this.selectedCountryCode(), phoneDigits: '' };
  }
  const match = this.countryCodes
    .map(c => c.code)
    .sort((a, b) => b.length - a.length)
    .find(code => phone.startsWith(code));

  if (match) {
    return {
      countryCode: match,
      phoneDigits: phone.slice(match.length),
    };
  }

  return { countryCode: this.selectedCountryCode(), phoneDigits: phone };
}

  onCountryCodeChange(code: string): void {
    this.selectedCountryCode.set(code);
    // clear phone number whenever user picks a new country code
    if (this.verifyForm) {
      this.verifyForm.get('phoneNumber')?.setValue('');
      // also reset verification state since number changed
      this.phoneVerified.set(false);
    }
  }

  //  User can continue only if one verification succeeded

  formValid = computed(() => {
    if (this.checkNationalIdIsSaudi()) {
      setRequiredForControls([this?.verifyForm?.get('phoneNumber')], true);
      return this.emailVerified() && this.phoneVerified();
    } else {
      setRequiredForControls([this?.verifyForm?.get('phoneNumber')], false);
      return this.emailVerified();
    }
  });
  /**
   * Always call register() — backend handles both create or update unverified user.
   */

  /**  Validate before verifying */
  // simple country-specific length rules for phone numbers
  // exposed so template can call it indirectly via validateContactField
  phoneLengthRules: Record<string, { min: number; max: number }> = {
    '+20': { min: 9, max: 10 }, // Egypt (allow 9 or 10 digits after country code)
    '+966': { min: 9, max: 9 }, // Saudi
    '+1': { min: 10, max: 10 }, // US/Canada
    // add other codes as needed
  };

  private isPhoneValidForCountry(phoneDigits: string): boolean {
    const rule = this.phoneLengthRules[this.selectedCountryCode()];
    if (rule) {
      return phoneDigits.length >= rule.min && phoneDigits.length <= rule.max;
    }
    // fallback generic rule: between 7 and maximum allowed
    return (
      phoneDigits.length >= 7 &&
      phoneDigits.length <= CustomValidators.defaultLengths.PHONE_NUMBER_MAX
    );
  }

  public validateContactField(type: VERIFICATION_ENUM): boolean {
    const value =
      type === VERIFICATION_ENUM.PHONE ? this.phoneNumberControl.value : this.emailControl.value;

    return this.isContactValueValid(type, value);
  }

  // Takes the value rather than reading the control: the already-registered validators call
  // this while the form is still being built.
  private isContactValueValid(type: VERIFICATION_ENUM, value: string): boolean {
    if (!value?.trim()) {
      return false;
    }

    if (type === VERIFICATION_ENUM.EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return false;
    }

    // Phone should only contain digits (country code is added separately)
    if (type === VERIFICATION_ENUM.PHONE) {
      if (!/^[0-9]+$/.test(value)) {
        return false;
      }
      if (!this.isPhoneValidForCountry(value)) {
        return false;
      }
    }

    return true;
  }

  // The phone length/digit rules and the stricter email pattern are not form validators, so
  // they are applied here: the server is asked only about a value that passes all of them.
  private phoneRegisteredValidator = alreadyRegisteredValidator(
    this.authService,
    ValidationErrorKeyEnum.PHONE_REGISTERED,
    'phoneNumberExists',
    (digits) =>
      this.isContactValueValid(VERIFICATION_ENUM.PHONE, digits)
        ? {
            nationalId: registerUser()?.nationalId,
            phoneNumber: `${this.selectedCountryCode()}${digits}`,
          }
        : null
  );

  private emailRegisteredValidator = alreadyRegisteredValidator(
    this.authService,
    ValidationErrorKeyEnum.EMAIL_REGISTERED,
    'emailExists',
    (email) =>
      this.isContactValueValid(VERIFICATION_ENUM.EMAIL, email)
        ? { nationalId: registerUser()?.nationalId, email }
        : null
  );

  /** Verify is offered only for a well-formed value that passed the already-registered check. */
  canVerify(type: VERIFICATION_ENUM): boolean {
    const isPhone = type === VERIFICATION_ENUM.PHONE;
    const control = isPhone ? this.phoneNumberControl : this.emailControl;
    const verified = isPhone ? this.phoneVerified() : this.emailVerified();

    return !verified && control.valid && this.validateContactField(type);
  }

  //  Form control getters
  get phoneNumberControl(): FormControl {
    return this.verifyForm.get('phoneNumber') as FormControl;
  }

  get emailControl(): FormControl {
    return this.verifyForm.get('email') as FormControl;
  }

  openPhoneVerification(): void {
    if (!this.canVerify(VERIFICATION_ENUM.PHONE)) return;
    // Concatenate country code with phone number for verification
    const fullPhoneNumber = `${this.selectedCountryCode()}${this.phoneNumberControl.value}`;
    const dialogRef = this.dialog.open(GenericVerificationModal, {
       autoFocus: false,
      ...this.dialogSize,
      data: {
        type: VERIFICATION_ENUM.PHONE,
        phone: fullPhoneNumber,
        isPublic: true,
        messageType: MESSAGE_TYPE_VERIFICATION_ENUM.REGISTRATION,
      },
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.phoneVerified.set(true);
        updateRegisterUser({
          phoneNumber: fullPhoneNumber,
          phoneVerified: true,
        });

        const successObject = { messages: ['CHANGE_PASSWORD.VERIFIED_SUCCESSFULLY'] };
        this.alertService.showSuccessMessage(successObject);
      }
    });
  }

  openEmailVerification(): void {
    if (!this.canVerify(VERIFICATION_ENUM.EMAIL)) return;

    const dialogRef = this.dialog.open(GenericVerificationModal, {
       autoFocus: false,
      ...this.dialogSize,
      data: {
        type: VERIFICATION_ENUM.EMAIL,
        phone: null,
        email: this.emailControl.value,
        isPublic: true,
        messageType: MESSAGE_TYPE_VERIFICATION_ENUM.REGISTRATION,
      },
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.emailVerified.set(true);
        updateRegisterUser({
          email: this.emailControl.value,
          emailVerified: true,
        });

        const successObject = { messages: ['CHANGE_PASSWORD.VERIFIED_SUCCESSFULLY'] };
        this.alertService.showSuccessMessage(successObject);
      }
    });
  }

  setUnVerified(type: VERIFICATION_ENUM) {
    if (
      (this.phoneVerified() && type === VERIFICATION_ENUM.PHONE) ||
      (this.emailVerified() && type === VERIFICATION_ENUM.EMAIL)
    ) {
      if (type === VERIFICATION_ENUM.PHONE) {
        this.phoneVerified.set(false);
        updateRegisterUser({ phoneVerified: false });
      } else if (type === VERIFICATION_ENUM.EMAIL) {
        this.emailVerified.set(false);
        updateRegisterUser({ emailVerified: false });
      }
    }
  }
}
