import { DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Breadcrumb } from 'primeng/breadcrumb';
import { MenuItem, SharedModule } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { GenericVerificationModal } from '../../../shared/generic-verification-component/generic-verification-component.component';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { MESSAGE_TYPE } from '@core/enums/message-type-enum';
import { MatDialog } from '@angular/material/dialog';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '@core/services/auth/auth.service';
import { Router, RouterLink } from '@angular/router';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { userProfile } from '@shared/models/features/Login/Profile';
import { LoggedInUser } from '@shared/models/auth/logged-in-user';
import { ProfileService } from '@core/services/Login/Profile.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { TranslateModule } from '@ngx-translate/core';
import { AlertService } from '@core/services/shared/alert.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { CustomValidators } from '@shared/validators/custom-validators';

@Component({
  selector: 'app-edit-profile',
  imports: [
    Breadcrumb,
    CommonModule,
    InputTextModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    ValidationMessagesComponent,
    RouterLink,
    SharedModule
  ],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.scss',
})
export class EditProfileComponent {
  //#region Properties
  breadcrumbs: MenuItem[] | undefined;
  CheckChangePhone?: string;

  private dialog = inject(MatDialog);
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  authService = inject(AuthService);
  profileService = inject(ProfileService);
  private localStorageService = inject(LocalStorageService);

  alertService = inject(AlertService);
  langService = inject(LanguageService);
  userData!: LoggedInUser;
  phoneVerified = signal(false);
  emailVerified = signal(false);
  canSave = signal(true);
  originalPhoneNumber!: string;
  originalemail!: string;
  editForm!: FormGroup;

  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  //#endregion

  //#region Lifecycle Hooks
  ngOnInit() {
    this.loadUserData();
    this.buildForm();
    this.initBreadcrumbs();
  }

  private initBreadcrumbs(): void {
    this.breadcrumbs = [
      { label: 'breadcrumbs.home', routerLink: '/entity-home' },
      { label: 'PROFILE.EDIT_TITLE' },
    ];
  }
  //#endregion

  //#region Data Loading
  private loadUserData(): void {
    // Copy, so the edits below don't touch the shared signed-in user (route is behind authGuard).
    this.userData = Object.assign(new LoggedInUser(), this.authService.getUser().value);

    if (!this.userData.fullNameEn && this.userData.fullNameAr) {
      this.userData.fullNameEn = this.userData.fullNameAr;
    }

    if (!this.userData.fullNameAr && this.userData.fullNameEn) {
      this.userData.fullNameAr = this.userData.fullNameEn;
    }

    this.originalPhoneNumber = this.userData.phoneNumber ?? '';
    this.originalemail = this.userData.email ?? '';
  }

  //#endregion

  //#region Form Handling
  private buildForm(): void {
    this.editForm = this.fb.group({
      username: [
        { value: this.userData?.fullNameAr ?? '', disabled: true },
        [Validators.required, Validators.minLength(3)],
      ],

      email: [
        { value: this.userData?.email ?? '', disabled: true },
        [Validators.required, Validators.email],
      ],

      phoneNumber: [
        this.userData?.phoneNumber ?? '',
        [
          Validators.required,
          // Saudi mobile only - 05x / 5x / 9665x / +9665x / 009665x
          // the pattern already fixes the length, so no min/max length here
          CustomValidators.pattern('SAUDI_NUMBER'),
        ],
      ],

      fullNameAr: [
        this.userData.fullNameAr ?? '',
        [Validators.required, Validators.minLength(3)],
      ],
      fullNameEn: [
        this.userData.fullNameEn ?? '',
        [Validators.required, Validators.minLength(3)],
      ],
    });

    this.editForm.get('phoneNumber')?.valueChanges.subscribe((value) => {
      if (value !== this.originalPhoneNumber) {
        this.canSave.set(false);
        this.phoneVerified.set(false);
      } else {
        this.canSave.set(true);
      }
    });
  }

  //#endregion

  //#region Helpers
  private prepareUpdatedData(): Partial<userProfile> {
    return {
      phoneNumber: this.editForm.get('phoneNumber')?.value,
      fullNameEn: this.editForm.get('fullNameEn')?.value,
      fullNameAr: this.editForm.get('fullNameAr')?.value,
    };
  }

  //#endregion

  //#region OTP Methods
  // The modal closes with the entered OTP on success, and with no value on cancel/failure,
  // so only a truthy result means the number was actually verified.
  GenerateOtp(request: any, onVerified: () => void) {
    const dialogRef = this.dialog.open(GenericVerificationModal, {
      autoFocus: false,
      ...this.dialogSize,
      data: request,
    });

    dialogRef.afterClosed().subscribe((otp) => {
      if (!otp) {
        // cancelled or verification failed - the number must stay unverified
        this.phoneVerified.set(false);
        this.canSave.set(false);
        return;
      }

      onVerified();
    });
  }

  //#endregion

  //#region Update Methods
  private persistVerifiedPhone(updatedData: Partial<userProfile>): void {
    updatedData.email = this.originalemail;

    this.profileService.updateUserProfileData(updatedData as userProfile).subscribe({
      next: () => {
        const newPhoneNumber = this.editForm.get('phoneNumber')?.value;
        this.userData.phoneNumber = newPhoneNumber;
        this.originalPhoneNumber = newPhoneNumber;

        this.phoneVerified.set(true);
        this.canSave.set(true);
        this.authService.loadUser().subscribe();

        const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
        this.alertService.showSuccessMessage(successObject);
      },
      error: () => {
        this.phoneVerified.set(false);
        this.canSave.set(false);
        const errorObject = { messages: ['COMMON.INVALID_NUMBER'] };
        this.alertService.showErrorMessage(errorObject);
      },
    });
  }

  verifyAndUpdatePhone(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const otpRequest = {
      email: this.originalemail,
      phone: this.editForm.get('phoneNumber')?.value,
      type: VERIFICATION_ENUM.PHONE,
      isPublic: true,
      messageType: MESSAGE_TYPE.VERIFY_PHONENUMBER,
    };

    // verify first, persist only after the OTP is confirmed
    this.GenerateOtp(otpRequest, () => {
      this.persistVerifiedPhone(this.prepareUpdatedData());
    });
  }

saveFullName(): void {
  // Validate the correct input
  const controlName = this.isEnglish ? 'fullNameEn' : 'fullNameAr';
  const control = this.editForm.get(controlName);

  if (control?.invalid) {
    control.markAsTouched();
    return;
  }

  const updatedData: Partial<userProfile> = {
    // never send the raw form value here - only the number that passed OTP verification
    phoneNumber: this.userData.phoneNumber,

    // update only the active field
    fullNameAr: this.isEnglish
      ? this.userData.fullNameAr
      : this.editForm.get('fullNameAr')?.value,

    fullNameEn: this.isEnglish
      ? this.editForm.get('fullNameEn')?.value
      : this.userData.fullNameEn,

    email: this.userData?.email ?? '',
  };

  this.profileService.updateUserProfileData(updatedData as userProfile).subscribe({
    next: () => {
      this.userData.fullNameAr = updatedData.fullNameAr as string;
      this.userData.fullNameEn = updatedData.fullNameEn as string;

      this.localStorageService.set(LOCALSTORAGE_ENUM.FULLNAME, updatedData.fullNameEn);
      this.localStorageService.set(LOCALSTORAGE_ENUM.FULLNAME_AR, updatedData.fullNameAr);
      this.authService.loadUser().subscribe();

      const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
      this.alertService.showSuccessMessage(successObject);
    },
    error: (err) => console.error('Error updating full name:', err),
  });
}
  get phoneNumberControl() {
    return this.editForm.get('phoneNumber') as FormControl;
  }
  get fullNameArControl() {
    return this.editForm.get('fullNameAr') as FormControl;
  }
  get fullNameEnControl() {
    return this.editForm.get('fullNameEn') as FormControl;
  }

 resetFormToOriginal(): void {
  if (!this.userData) return;

  this.editForm.reset({
    username: this.isEnglish
      ? this.userData.fullNameEn
      : this.userData.fullNameAr,

    email: this.userData.email,
    phoneNumber: this.userData.phoneNumber,

    // Reset both localized name fields
    fullNameAr: this.userData.fullNameAr,
    fullNameEn: this.userData.fullNameEn,
  });

  // Reset OTP-related state
  this.phoneVerified.set(false);
  this.canSave.set(true);
}


  getCurrentLanguage() {
    return this.langService.getCurrentLanguage();
  }

  get isEnglish(): boolean {
    return this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }

  //#endregion
}
