import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { ButtonModule } from 'primeng/button';
import { CustomValidators } from '@shared/validators/custom-validators';
import { ValidationMessagesComponent } from '../../../../../../../shared/validation-message/validation-message.component';
import { GenericAstricComponent } from '../../../../../../../shared/generic-astric/generic-astric.component';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { CancelModalComponent } from '../cancel-modal/cancel-modal.component';
import { AutoFocusInvalidDirective } from '../../../../../../../shared/directives/auto-focus-invalid.directive';

@Component({
  selector: 'app-address',
  imports: [
    InputTextModule,
    InputTextModule,
    ReactiveFormsModule,
    ButtonModule,
    ValidationMessagesComponent,
    GenericAstricComponent,
    TranslateModule,
    AutoFocusInvalidDirective,
  ],
  templateUrl: './address.component.html',
  styleUrl: './address.component.scss',
})
export class AddressComponent {
  form!: FormGroup;

  private fb = inject(FormBuilder);
  inquiryStore = inject(InquiryStore);
  dialog = inject(MatDialog);

      dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  ngOnInit() {
    this.buildForm();
    this.patchingValuToLoadInInit();
  }
  //#region building form
  buildForm() {
    this.form = this.fb.group({
      buildingNumber: [
        '',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          // Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      regionName: [
        '',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      postNumber: [
        '',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      street: [
        '',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      city: [
        '',
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      additionalNumber: [
        '',
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
    });
  }
  get buildingNumberControl() {
    return this.form.get('buildingNumber') as FormControl;
  }
  get regionNameControl() {
    return this.form.get('regionName') as FormControl;
  }
  get postNumberControl() {
    return this.form.get('postNumber') as FormControl;
  }
  get streetControl() {
    return this.form.get('street') as FormControl;
  }
  get cityControl() {
    return this.form.get('city') as FormControl;
  }
  get additionalNumberControl() {
    return this.form.get('additionalNumber') as FormControl;
  }
  //#endregion

  setDataToStore() {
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
  }
  patchingValuToLoadInInit() {
    this.form.patchValue({
      buildingNumber: this.inquiryStore.data()?.linkedAccount?.company?.buildingNumber,
      regionName: this.inquiryStore.data()?.linkedAccount?.company?.regionName,
      postNumber: this.inquiryStore.data()?.linkedAccount?.company?.postNumber,
      street: this.inquiryStore.data()?.linkedAccount?.company?.street,
      city: this.inquiryStore.data()?.linkedAccount?.company?.city,
      additionalNumber: this.inquiryStore.data()?.linkedAccount?.company?.additionalNumber,
    });
  }
  handleInValid() :boolean {
      if (this.form.invalid) {
      this.form.markAllAsTouched();
      return true;
    } return false;
  }
  nextStep() {
  if (this.handleInValid()) return;
    this.setDataToStore();
    this.inquiryStore.nextStep();
  }
  prevStep() {
    this.setDataToStore();
    this.inquiryStore.prevStep();
  }
  onSubmit() {
    this.handleInValid()
  }
    openDialogOnCancel(): void {
    const dialogRef = this.dialog.open(CancelModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
