import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GovernmentalService } from '@core/services/governmental/governmental.service';
import { ProfileService } from '@core/services/Login/Profile.service';
import { LanguageService } from '@core/services/shared/language.service';
import { Button, ButtonModule } from 'primeng/button';
import { RegisterGovermnetalStore } from '../helpers/govermnetal-registration-store';
import { GovernmentalRegistrationFactory } from '../helpers/govermnetal-registration-factory';
import { GovernmentalRegisterHelper } from '../helpers/governmental-registration-helper';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { SelectModule } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { ToastService } from '@core/services/shared/toast.service';

@Component({
  selector: 'app-terms-conditions',
  imports: [
    Button,
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    TranslateModule,
    ReactiveFormsModule
  ],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.scss',
})
export class TermsConditionsComponent {
  route = inject(ActivatedRoute);
  router = inject(Router);
  languageService = inject(LanguageService);
  fb = inject(FormBuilder);
  governmentalService = inject(GovernmentalService);
  profileService = inject(ProfileService);
  store = inject(RegisterGovermnetalStore);
  governmentalRegistrationFactory = inject(GovernmentalRegistrationFactory);
  registerGovernmentalHelper = inject(GovernmentalRegisterHelper);
  toastService = inject(ToastService);
  approvalForm = this.governmentalRegistrationFactory.createApprovalForm(this.fb);

  ngOnInit() {
    if (!this.store.isRegistrationDateStepValid() || !this.store.isConfirmationStepValid())
      this.store.moveToRegistrationDataStep();
  }

  submit() {
    if (!this.approvalForm.get('rulesAndTermsAcceptance')?.value) {
      this.approvalForm.markAllAsTouched();
      return;
    }

    this.store.end();
    const payload = this.store.writeGovernmentalModel();

    const isEdit = this.store.isEdit();
    const linkedAccountId = this.store.editLinkedAccountId();
    const request$ =
      isEdit && linkedAccountId
        ? this.governmentalService.updateByLinkedAccount(linkedAccountId, payload)
        : this.governmentalService.create(payload);

    request$.subscribe({
      next: (res) => {
        this.toastService.show(
          'success',
          isEdit && linkedAccountId ? 'COMMON.UPDATED_SUCCESSFULLY' : 'COMMON.SAVED_SUCCESSFULLY',
          'COMMON.SUCCESS'
        );
        if (isEdit && linkedAccountId) {
          this.router.navigate([`home-account-pending/${linkedAccountId}`]);
        } else {
          // Land on the new account's pending page so its details are cached into
          // LINKED_ACCOUNTS (home-account-pending does the merge) — this makes the
          // home-individual "continue as ..." button disable and the header dropdown list it.
          const newLinkedAccountId = res?.data?.fkLinkedAccountId;
          if (newLinkedAccountId != null && !Number.isNaN(Number(newLinkedAccountId))) {
            this.router.navigate([`home-account-pending/${newLinkedAccountId}`]);
          } else {
            this.router.navigate(['home-individual']);
          }
        }
        this.store.clear();
      },
      error: (err) => {
        const messageKey = err?.error?.error?.messageKey || 'SERVER_INTERNAL_ERROR';
        const translationKey = messageKey.includes('.') ? messageKey : `COMMON.${messageKey}`;

        this.toastService.show('error', translationKey, 'COMMON.ERROR_SUMMARY');
      },
    });
  }

  previous() {
    this.store.moveToEmailConfirmtionStep();
  }

  cancel() {
    this.store.clear();
    this.registerGovernmentalHelper.cancelGovernmentalRequest();
  }
}
