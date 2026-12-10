import { ValidationMessagesComponent } from './../../../../../../../shared/validation-message/validation-message.component';
import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule, DatePipe } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { ButtonModule } from 'primeng/button';
import { InputRestrictionDirective } from '../../../../../../../shared/directives/input-restriction.directive';
import { TranslateModule } from '@ngx-translate/core';
import { GenericActiveLabelBadge } from '../../../../../../../shared/generic-active-label/generic-active-label.component';
import { GenericAstricComponent } from '../../../../../../../shared/generic-astric/generic-astric.component';
import { CustomValidators } from '@shared/validators/custom-validators';
import { MatDialog } from '@angular/material/dialog';
import { DialogRef } from '@angular/cdk/dialog';
import { CancelModalComponent } from '../cancel-modal/cancel-modal.component';
import { AutoPlaceholderDirective } from '../../../../../../../shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '../../../../../../../shared/directives/required-marker.directive';
import { AutoFocusInvalidDirective } from '../../../../../../../shared/directives/auto-focus-invalid.directive';
import { GenericModalConfirmationComponent } from '../../../../../../../shared/generic-modal-confirmation/generic-modal-confirmation.component';
import { Router } from '@angular/router';
import { ReturnedRequestNoteComponent } from '@shared/returned-request-note/returned-request-note.component';

@Component({
  selector: 'app-complete-data',
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    ReactiveFormsModule,
    TranslateModule,
    DatePipe,
    AutoPlaceholderDirective,
    RequiredMarkerDirective,
    AutoFocusInvalidDirective,
    ValidationMessagesComponent,
    ReturnedRequestNoteComponent
  ],
  templateUrl: './complete-data.component.html',
  styleUrl: './complete-data.component.scss',
})
export class CompleteDataComponent {
  companyRegisteredList: any;
  dataOfEntityTypeObject: any;
  form!: FormGroup;
  /** True when the integration did not return the English / Arabic company name, so the user must type it. */
  isNameMissing = false;
  isNameArMissing = false;
  dialog = inject(MatDialog);
  matDialog = inject(MatDialog);
  private fb = inject(FormBuilder);
  inquiryStore = inject(InquiryStore);
  languageService = inject(LanguageService);
  router = inject(Router);
  getArAndEnProprety = this.languageService.getArAndEnProprety;
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  loadingCompanyData() {
    this.companyRegisteredList = this.inquiryStore.data();
    this.companyRegisteredList = this.companyRegisteredList?.linkedAccount?.company;
  }

  ngOnInit() {
    this.loadingCompanyData();
    this.resolveMissingNames();
    this.buildForm();
    this.dataOfEntityTypeObject = this.inquiryStore.dataOfEntityTypeObject();
    if (this.companyRegisteredList) {
      this.form.patchValue({
        name: this.companyRegisteredList?.name,
        nameAr: this.companyRegisteredList?.nameAr,
        ownerName: this.companyRegisteredList?.ownerName,
        ssn: this.companyRegisteredList?.ssn,
        publicName: this.companyRegisteredList?.publicName,
        licanceCountryNumber: this.companyRegisteredList?.licanceCountryNumber,
      });
    }
  }

  /**
   * A name is editable when the integration flagged it missing (kept in the store so the input
   * stays visible after the user typed it and navigated back) or when it is still empty (edit mode).
   */
  resolveMissingNames() {
    const missing = this.inquiryStore.missingIntegrationNames();
    const isEmpty = (v: any) => v == null || String(v).trim() === '';
    this.isNameMissing = missing.name || isEmpty(this.companyRegisteredList?.name);
    this.isNameArMissing = missing.nameAr || isEmpty(this.companyRegisteredList?.nameAr);
  }

  get hasAnyIntegrationName(): boolean {
    return !this.isNameMissing || !this.isNameArMissing;
  }

  buildForm() {
    // name / nameAr are ALWAYS required: when the integration returned them they are already valid,
    // when it did not, the user must type them (the inputs are shown) before going to the next step.
    // Format / length rules apply only to user-typed values so integration data is never rejected.
    this.form = this.fb.group({
      name: [
        this.companyRegisteredList?.name,
        [
          Validators.required,
          CustomValidators.noWhitespace(),
          ...(this.isNameMissing
            ? [
                CustomValidators.pattern('ENG_NUM'),
                Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
                Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
              ]
            : []),
        ],
      ],
      nameAr: [
        this.companyRegisteredList?.nameAr,
        [
          Validators.required,
          CustomValidators.noWhitespace(),
          ...(this.isNameArMissing
            ? [
                CustomValidators.pattern('AR_NUM'),
                Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
                Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
              ]
            : []),
        ],
      ],
      ownerName: [this.companyRegisteredList?.ownerName , [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),]] ,
      ssn: [this.companyRegisteredList?.ssn ,[
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),]],
      publicName: [this.companyRegisteredList?.publicName ,[
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)]],
      licanceCountryNumber: [
        this.companyRegisteredList?.licanceCountryNumber,
        [
          // Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.noWhitespace()
        ],
      ],
    });
  }
  get licanceCountryNumberControl() {
    return this.form.get('licanceCountryNumber') as FormControl;
  }

  next() {
    if (this.form.invalid) {
      console.log(this.form);

      this.form.markAllAsTouched();
      return;
    }

    const currentData = this.inquiryStore.data();
    this.inquiryStore.setData({
      linkedAccount: {
        ...currentData.linkedAccount,
        company: {
          ...currentData.linkedAccount?.company,
          ...this.form.value,
        },
      },
    });
    this.inquiryStore.nextStep();
  }
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
  }
  parseDate(date: string) {
    return new Date(date);
  }

  resetData() {
    this.inquiryStore.reset();
    this.router.navigate(['home-individual']);
  }

  openDialogOnCancel() {
    const dialogRef = this.dialog.open(GenericModalConfirmationComponent, {
      ...this.dialogSize,
      data: {
        title: 'COMPANY_REGISTER_ENTITY.CONFIRM_CANCEL_LINKING',
        confirmLabel: 'COMMON.CONFIRM',
        cancelLabel: 'COMMON.CANCEL',
        confirm: () => {
          this.resetData();
        },
      },
    });
    dialogRef.afterClosed().subscribe(() => {
    });
  }
    getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
}
