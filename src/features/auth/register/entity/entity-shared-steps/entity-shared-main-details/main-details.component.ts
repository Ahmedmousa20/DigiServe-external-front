import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FileUploadComponent } from '@shared/file-upload';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { ReturnedRequestNoteComponent } from '@shared/returned-request-note/returned-request-note.component';

@Component({
  selector: 'entity-shared-main-details',
  imports: [
    InputText,
    DatePickerModule,
    InputText,
    DatePickerModule,
    ReactiveFormsModule,
    CommonModule,
    ValidationMessagesComponent,
    FileUploadComponent,
    TranslateModule,
    ReturnedRequestNoteComponent,
  ],
  templateUrl: './main-details.component.html',
  styleUrl: './main-details.component.scss',
})
export class EntitySharedMainDetailsComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  //#endregion
  //#region DP
  systemSettingHelperService = inject(SystemSettingHelperService);
  activatedRoute = inject(ActivatedRoute);

  //#region
  ngOnInit() {}
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getWhichAccountWeStand() {
    return this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
  }
  async beforeNext(): Promise<boolean> {
    if (this.getWhichAccountWeStand() == ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT) {
      this.form
        .get('entityTypeId')
        ?.patchValue(ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT, { emitEvent: false });
    } else if (this.getWhichAccountWeStand() == ENTITIES_ENUM.TRAINING_CENTER) {
      this.form
        .get('entityTypeId')
        ?.patchValue(ENTITIES_ENUM.TRAINING_CENTER, { emitEvent: false });
    } else if (this.getWhichAccountWeStand() == ENTITIES_ENUM.CHARITABLE_ORGANIZATION) {
      this.form
        .get('entityTypeId')
        ?.patchValue(ENTITIES_ENUM.CHARITABLE_ORGANIZATION, { emitEvent: false });
    }
    // this.patchDataNotHaveInputs();
    return true;
  }

  //#endregion

  //#region translation
  ENTITIES_ENUM = ENTITIES_ENUM;

  getAccountTitleTranslationKey(): string {
    debugger
    const account = this.getWhichAccountWeStand();

    if (account === ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT) {
      return 'ACCOUNTS.PROFESSIONAL_SCIENTIFIC_HEALTH_ASSOCIATIONS';
    }

    if (account === ENTITIES_ENUM.TRAINING_CENTER) {
      return 'ACCOUNTS.TRAINING_CENTERS';
    }

    if (account === ENTITIES_ENUM.CHARITABLE_ORGANIZATION) {
      return 'ACCOUNTS.CHARITABLE_ORGANIZATIONS';
    }

    return 'ACCOUNTS.PROFESSIONAL_SCIENTIFIC_HEALTH_ASSOCIATIONS';
  }

  getLicenseNumberTranslationKey(): string {
    const account = this.getWhichAccountWeStand();

    if (account === ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT) {
      return 'ACCOUNTS.ASSOCIATION_LICENSE_NUMBER';
    }

    if (account === ENTITIES_ENUM.TRAINING_CENTER) {
      return 'ACCOUNTS.TRAINING_CENTER_LICENSE_NUMBER';
    }

    if (account === ENTITIES_ENUM.CHARITABLE_ORGANIZATION) {
      return 'ACCOUNTS.CHARITABLE_ORGANIZATION_LICENSE_NUMBER';
    }

    return 'ACCOUNTS.ASSOCIATION_LICENSE_NUMBER';
  }

  getLicenseAttachmentTranslationKey(): string {
    const account = this.getWhichAccountWeStand();

    if (account === ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT) {
      return 'ACCOUNTS.ASSOCIATION_LICENSE_ATTACHMENT';
    }

    if (account === ENTITIES_ENUM.TRAINING_CENTER) {
      return 'ACCOUNTS.TRAINING_CENTER_LICENSE_ATTACHMENT';
    }

    if (account === ENTITIES_ENUM.CHARITABLE_ORGANIZATION) {
      return 'ACCOUNTS.CHARITABLE_ORGANIZATION_LICENSE_ATTACHMENT';
    }

    return 'ACCOUNTS.ASSOCIATION_LICENSE_ATTACHMENT';
  }
  //#endregion
}
