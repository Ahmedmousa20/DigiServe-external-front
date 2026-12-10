import { debug } from 'node:console';
import { FormBuilder, FormGroup, Validators, ValueChangeEvent } from '@angular/forms';
import { inject, Injectable } from '@angular/core';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { WriteGovernmentalModel } from '@shared/models/accounts/governmentals/write-models/write-government-model';
import { RegisterGovermnetalStore } from './govermnetal-registration-store';

@Injectable({ providedIn: 'root' })
export class GovernmentalRegistrationFactory {
  store = inject(RegisterGovermnetalStore);

  createRegistrationDataForm(fb: FormBuilder) {
    const model = this.store.writeGovernmentalModel();
    const governmentalForm = fb.group({
      organizationCategory: [
        model.organizationCategory,
        [Validators.required, Validators.maxLength(250)],
      ],
      name: [model.name, [Validators.required, Validators.maxLength(250)]],
      mailbox: [model.mailbox, [Validators.required, Validators.maxLength(250)]],
      phone: [model.phone, [Validators.required, Validators.maxLength(250)]],
      faxCode: [model.faxCode, [Validators.required, Validators.maxLength(250)]],
      email: [model.email, [Validators.required, Validators.email]],
      buildingNumber: [model.buildingNumber, [Validators.required, Validators.maxLength(250)]],
      mailboxCode: [model.mailboxCode, Validators.required],
      destrict: [model.destrict, Validators.required],
      street: [model.street, Validators.required],
      city: [model.city, Validators.required],
      subNumber: [model.subNumber, Validators.required],
      shortAddress: [model.shortAddress, Validators.required],
      websiteUrl: [model.websiteUrl],
      rulesAndTermsAcceptance: [model.rulesAndTermsAcceptance, Validators.required],
      authorizationLetterAttachmentDocId: [
        model.authorizationLetterAttachmentDocId,
        Validators.required,
      ],
    });
    return governmentalForm;
  }

  createConfirmationEmailForm(fb: FormBuilder) {
    const model = this.store.writeGovernmentalModel();
    const confirmationEmail = fb.group({
      email: [model.email, Validators.required],
    });
    return confirmationEmail;
  }

  createApprovalForm(fb: FormBuilder) {
    const model = this.store.writeGovernmentalModel();
    const confirmationEmail = fb.group({
      rulesAndTermsAcceptance: [model.rulesAndTermsAcceptance, Validators.required],
    });
    return confirmationEmail;
  }
  static initGovernmental(): WriteGovernmentalModel {
    return {
      entityTypeId: Number(ENTITIES_ENUM.GOVERNMENTAL_ACCOUNT),
      organizationCategory: '',
      name: '',
      mailbox: '',
      phone: '',
      faxCode: '',
      email: '',
      buildingNumber: '',
      mailboxCode: '',
      destrict: '',
      street: '',
      city: '',
      subNumber: '',
      shortAddress: '',
      websiteUrl: null,
      rulesAndTermsAcceptance: false,
      authorizationLetterAttachmentDocId: '',
    };
  }

  static mapToWriteGovernmentalModel(governmentalForm: FormGroup): WriteGovernmentalModel {
    const v = governmentalForm.getRawValue();
    return {
      entityTypeId: Number(ENTITIES_ENUM.GOVERNMENTAL_ACCOUNT),
      organizationCategory: v.organizationCategory!,
      name: String(v.name),
      mailbox: v.mailbox,
      phone: v.phone,
      faxCode: v.faxCode,
      email: v.email,
      buildingNumber: v.buildingNumber,
      mailboxCode: v.mailboxCode,
      destrict: v.destrict,
      street: v.street,
      city: v.city,
      subNumber: v.subNumber,
      shortAddress: v.shortAddress,
      websiteUrl: v.websiteUrl,
      rulesAndTermsAcceptance: v.rulesAndTermsAcceptance,
      authorizationLetterAttachmentDocId: v.authorizationLetterAttachmentDocId,
    };
  }
}
