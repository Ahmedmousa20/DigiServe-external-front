import { AlertService } from '@core/services/shared/alert.service';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LanguageService } from '@core/services/shared/language.service';
import { ButtonModule } from 'primeng/button';
import { CompanyInquiryService } from '@core/services/features/company-inquiry-register.service';
import { CompaniesService } from '@core/services/features/companies.service';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { CancelModalComponent } from '../cancel-modal/cancel-modal.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-terms-conditions',
  imports: [ButtonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.scss',
})
export class TermsConditionsComponent {
  form!: FormGroup;
      dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  private fb = inject(FormBuilder);
  inquiryStore = inject(InquiryStore);
  languageService = inject(LanguageService);
  companyInquiryService = inject(CompanyInquiryService);
  companiesService = inject(CompaniesService);
  alertService = inject(AlertService);
  dialog = inject(MatDialog);
  router = inject(Router);

  getArAndEnProprety = this.languageService.getArAndEnProprety;
  inqueryDataFromStore: any;
  ngOnInit(): void {
    console.log(this.inquiryStore.mappedData());
    this.inqueryDataFromStore = this.inquiryStore.data();
    this.buildForm();
  }
  buildForm() {
    this.form = this.fb.group({
      rulesAcceptance: [false, Validators.requiredTrue],
    });
  }

  get rulesAcceptanceControl() {
    return this.form.get('rulesAcceptance') as FormControl;
  }

  prevStep() {
    this.inquiryStore.prevStep();
  }
  removePhoneFromSession() {
    sessionStorage.removeItem('verifiedPhoneForEntityRegisteriation');
  }
  completeRegistration() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.inquiryStore.setData({ rulesAcceptance: this.form.value.rulesAcceptance });

    if (this.inquiryStore.isEdit()) {
      const linkedAccountId = this.inquiryStore.editLinkedAccountId()!;
      const company = this.inquiryStore.data()?.linkedAccount?.company ?? {};
      // Body = CompanyModel (the company object the steps edited) for PUT api/companies/{id}.
      const payload: any = {
        ...company,
        rulesAcceptance: this.form.value.rulesAcceptance,
        isEmailVerified: true,
        linkedAccountId,
      };
      this.companiesService.updateByLinkedAccount(linkedAccountId, payload).subscribe({
        next: () => {
          this.removePhoneFromSession();
          this.router.navigate([`/home-account-pending/${linkedAccountId}`]);
          this.inquiryStore.reset();
        },
        error: (err) => {
          console.log(err);
        },
      });
      return;
    }

    this.companyInquiryService.addCompanyForIndividual(this.inquiryStore.mappedData()).subscribe({
      next: (res :any) => {

        this.removePhoneFromSession();
        // const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
        // this.alertService.showSuccessMessage(successObject);

        // Land on the new account's pending page: home-account-pending caches it into
        // LINKED_ACCOUNTS and the header re-reads that on navigation, so the home-individual
        // "continue as ..." button disables and the dropdown lists the newly linked account.
        const last = res.data.linkedAccounts[res.data.linkedAccounts.length - 1];
        this.router.navigate([`/home-account-pending/${last.id}`]);
        this.inquiryStore.reset();

      },
      error: (err) => {
        this.alertService.showErrorMessage({
          messages: [`COMMON.CAN_NOT_APPLY_TWO_ACCOUNTS_FROM_SAME_TYPE`],
        });
        return; 
      },
    });
  }
    openDialogOnCancel(): void {
    const dialogRef = this.dialog.open(CancelModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
