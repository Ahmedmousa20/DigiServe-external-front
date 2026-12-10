import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, effect, DestroyRef } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { userProfile } from '@shared/models/features/Login/Profile';
import { registerUser, setRegisterUser } from '@core/state/register.store';
import { ValidationMessagesComponent } from '../../../../../../../shared/validation-message/validation-message.component';
import { AuthService } from '@core/services/auth/auth.service';
import { BaseLookupModel } from '@features/lookups/base-lookup-model';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { LookupModel } from '@shared/models/features/lookups/lookup';
import { RequiredMarkerDirective } from '../../../../../../../shared/directives/required-marker.directive';
import { CustomValidators } from '@shared/validators/custom-validators';
import { LookupTypeService } from '@core/services/lookups/lookupTypeService.service';
import { RegionService } from '@core/services/lookups/region.service';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { alreadyRegisteredValidator } from '../../already-registered.validator';

@Component({
  selector: 'app-register-not-saudi',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    PasswordModule,
    DatePickerModule,
    SelectModule,
    ValidationMessagesComponent,
    TranslateModule,
    RequiredMarkerDirective,
    GenericSelectComponent,
  ],
  templateUrl: './register-not-saudi.component.html',
  styleUrl: './register-not-saudi.component.scss',
})
export class RegisterNotSaudiComponent implements OnInit {
  fb = inject(FormBuilder);
  destroyRef = inject(DestroyRef);
  authService = inject(AuthService);
  lookupTypeService = inject(LookupTypeService);
  defaultLengths = CustomValidators.defaultLengths;
  personalForm!: FormGroup;
  model = new userProfile();
  maxDate!: Date;
  NationalityActivation: boolean = false;
  EducationActivation: boolean = false;
  GenderActivation: boolean = false;
  RegionActivation: boolean = false;
  CityActivation: boolean = false;
  cities: any[] = [];
  regions: LookupModel[] = [];
  nationalities: LookupModel[] = [];
  educationLevels: LookupModel[] = [];
  genders: LookupModel[] = [];
  languageService = inject(LanguageService);
  private lookupService = inject(RegionService);

  constructor() {
    // ? Watch the registerUser store reactively
    effect(() => {
      const data = registerUser();
      if (data && this.personalForm) {
        // Only patch if something changed to avoid loops
        const currentValue = this.personalForm.getRawValue();
        const hasChanges = Object.keys(data).some(
          (key) => (data as any)[key] !== (currentValue as any)[key]
        );
        if (hasChanges) {
          this.personalForm.patchValue(data, { emitEvent: false });
        }
      }
    });
  }

  GetAllLookupsType() {
    this.lookupTypeService.getAll().subscribe((res) => {
      if (res && res.length) {
        const nat = res.find((x) => x.id === LOOKUP_TYPE_ENUM.NATIONALITY);
        this.NationalityActivation = nat?.isActive ?? false;
        const edu = res.find((x) => x.id === LOOKUP_TYPE_ENUM.EDUCATIONAL_LEVEL);
        this.EducationActivation = edu?.isActive ?? false;
        console.log(this.EducationActivation);
        const gen = res.find((x) => x.id === LOOKUP_TYPE_ENUM.GENDER);
        this.GenderActivation = gen?.isActive ?? false;
        const reg = res.find((x) => x.id === LOOKUP_TYPE_ENUM.REGION);
        this.RegionActivation = reg?.isActive ?? false;
        const cit = res.find((x) => x.id === LOOKUP_TYPE_ENUM.CITY);
        this.CityActivation = cit?.isActive ?? false;
      }
    });
  }
  getallRegions() {
    this.authService.getActiveRegisterLookup().subscribe((res) => {
      if (res && res.length) {
        this.regions = res.filter((x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.REGION);
        console.log(this.regions);
      }
    });
  }

  getCitiesByRegionId = (regionId: number) => {
    return this.lookupService.getSubLookupByLookupId(regionId);
  };

  ngOnInit(): void {
    const today = new Date();
    this.GetAllLookupsType();
    this.maxDate = new Date(today.getFullYear() - 10, today.getMonth(), today.getDate());
    this.personalForm = this.fb.group(this.model.buildForm());
    // Added before the saved data is patched in, so a restored national id is checked too.
    this.nationalIdControl.addAsyncValidators(
      alreadyRegisteredValidator(
        this.authService,
        ValidationErrorKeyEnum.NATIONAL_ID_REGISTERED,
        'nationalIdExists',
        (nationalId) => ({ nationalId })
      )
    );
    this.authService.getActiveRegisterLookup().subscribe((res) => {
      if (res && res.length) {
        console.log(res);
        // this.cities = res.filter((x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.CITY);
        // this.regions = res.filter((x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.REGION);
        this.getallRegions();
        this.nationalities = res.filter((x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.NATIONALITY);
        this.educationLevels = res.filter(
          (x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.EDUCATIONAL_LEVEL
        );
        this.genders = res.filter((x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.GENDER);
      }
    });
    // Remove validators for email and phone in Step 1
    this.personalForm.get('email')?.clearValidators();
    this.personalForm.get('phoneNumber')?.clearValidators();

    // Recalculate form validity after changes
    this.personalForm.get('email')?.updateValueAndValidity({ emitEvent: false });
    this.personalForm.get('phoneNumber')?.updateValueAndValidity({ emitEvent: false });

    // ? Load existing data if present
    const savedUser = registerUser();
    if (savedUser) {
      this.personalForm.patchValue(savedUser, { emitEvent: false });
    }

    // ? Keep store in sync
    const sub = this.personalForm.valueChanges.subscribe((value) => {
      const merged = { ...registerUser(), ...value };
      setRegisterUser(merged);
    });
    this.handleConfirmPassword();

    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  getCitiesByRegion = (regionId: number) => {
    this.lookupService.getSubLookupByLookupId(regionId).subscribe((res) => {
      console.log(res);
      this.cities = res;
    });
  };

  onSubmit(): void {
    if (this.personalForm.invalid) {
      this.personalForm.markAllAsTouched();
      return;
    }

    const formValue = this.personalForm.getRawValue();
    setRegisterUser(Object.assign(new userProfile(), formValue));
  }

  // ?? Getters for each control
  get nationalIdControl(): FormControl {
    return this.personalForm.get('nationalId') as FormControl;
  }

  get fullNameArControl(): FormControl {
    return this.personalForm.get('fullNameAr') as FormControl;
  }

  get fullNameEnControl(): FormControl {
    return this.personalForm.get('fullNameEn') as FormControl;
  }

  get birthDateControl(): FormControl {
    return this.personalForm.get('birthDate') as FormControl;
  }

  get nationalityIdControl(): FormControl {
    return this.personalForm.get('nationalityId') as FormControl;
  }

  get passwordControl(): FormControl {
    return this.personalForm.get('password') as FormControl;
  }

  get confirmPasswordControl(): FormControl {
    return this.personalForm.get('confirmPassword') as FormControl;
  }

  get regionIdControl(): FormControl {
    return this.personalForm.get('regionId') as FormControl;
  }

  get cityIdControl(): FormControl {
    return this.personalForm.get('cityId') as FormControl;
  }

  get genderIdControl(): FormControl {
    return this.personalForm.get('genderId') as FormControl;
  }

  get educationLevelIdControl(): FormControl {
    return this.personalForm.get('educationLevelId') as FormControl;
  }
  //#region handle subscrie confirm password
  handleConfirmPassword() {
    this.personalForm.get('password')?.valueChanges.subscribe(() => {
      this.personalForm.get('confirmPassword')?.updateValueAndValidity();
    });
    this.personalForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      this.personalForm.get('confirmPassword')?.updateValueAndValidity();
    });
  }
  //#endregion

  getPropertyName() {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? 'lookupEn'
      : 'lookupAr';
  }

  getPropertyNameForCity() {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? 'subLookupEn'
      : 'subLookupAr';
  }
}
