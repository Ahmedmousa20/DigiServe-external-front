import { Component, computed, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { GovernmentalService } from '@core/services/governmental/governmental.service';
import { ProfileService } from '@core/services/Login/Profile.service';
import { LanguageService } from '@core/services/shared/language.service';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { RegisterGovermnetalStore } from '../helpers/govermnetal-registration-store';
import { GovernmentalRegistrationFactory } from '../helpers/govermnetal-registration-factory';
import { GovernmentalRegisterHelper } from '../helpers/governmental-registration-helper';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { GenericVerificationModal } from '@shared/generic-verification-component/generic-verification-component.component';
import { MESSAGE_TYPE_VERIFICATION_ENUM } from '@core/enums/message-type-verification-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';

@Component({
  selector: 'app-confirmation',
  imports: [
    InputText,
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    TranslateModule,
    ReactiveFormsModule,
  ],
  templateUrl: './confirmation.component.html',
  styleUrl: './confirmation.component.scss',
})
export class ConfirmationComponent {
  // #region injections
  dialog = inject(MatDialog);
  dialogSize = { width: '100%', maxWidth: '600px' };

  route = inject(ActivatedRoute);
  router = inject(Router);
  languageService = inject(LanguageService);
  fb = inject(FormBuilder);
  governmentalService = inject(GovernmentalService);
  profileService = inject(ProfileService);
  store = inject(RegisterGovermnetalStore);
  governmentalRegistrationFactory = inject(GovernmentalRegistrationFactory);
  registerGovernmentalHelper = inject(GovernmentalRegisterHelper);
  confirmationEmailForm = this.governmentalRegistrationFactory.createConfirmationEmailForm(this.fb);

  isEmailVerified = computed(() => this.store.isConfirmationStepValid());

  ngOnInit() {
    if (!this.store.isRegistrationDateStepValid()) this.store.moveToRegistrationDataStep();

    // Editing the email after a successful OTP invalidates it — the user has to verify again.
    this.confirmationEmailForm.get('email')?.valueChanges.subscribe((value) => {
      if (value !== this.store.writeGovernmentalModel().email) this.store.resetEmailVerification();
    });
  }

  openEmailVerification(): void {
    if (!this.confirmationEmailForm.get('email')?.value) return;
    const email = this.confirmationEmailForm.get('email')?.value as string;
    const dialogRef = this.dialog.open(GenericVerificationModal, {
       autoFocus: false,
      ...this.dialogSize,
      data: {
        type: VERIFICATION_ENUM.EMAIL,
        phone: null,
        email: email,
        isPublic: true,
        messageType: MESSAGE_TYPE_VERIFICATION_ENUM.VERIFY_EMAIL,
      },
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.store.changeEmail(email);
        // Stay on this step — the user moves on with "Next".
        this.store.markEmailVerified();
      }
    });
  }

  //#region functionallity
  nextStep(): void {
    if (!this.isEmailVerified()) return;
    this.store.moveToAcceptanceStep();
  }

  previous() {
    this.store.moveToRegistrationDataStep();
  }

  cancel() {
    this.store.clear();
    this.registerGovernmentalHelper.cancelGovernmentalRequest();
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
}
