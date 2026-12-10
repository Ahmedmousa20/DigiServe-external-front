import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { TranslateService } from '@ngx-translate/core';

import { EntitySharedOfficeAddressComponent } from '../../entity-shared-steps/entity-shared-office-address/office-address.component';
import { EntitySharedAccountInfoComponent } from '../../entity-shared-steps/entity-shared-account-info/account-info.component';
import { EntitySharedVerifyDataComponent } from '../../entity-shared-steps/entity-shared-verify-data/verify-data.component';
import { EntitySharedTermsAndConditionsComponent } from '../../entity-shared-steps/entity-shared-terms-and-conditions/terms-and-conditions.component';
import { ProfessionalScientificHealthAssociation } from '@shared/models/auth/professional-scientific-health-association/professional-scientific-health-association';
import { EntitySharedMainDetailsComponent } from '../../entity-shared-steps/entity-shared-main-details/main-details.component';
// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';
// Factory function to create workshop steps with forms
export function createProfessionalScientificMainDetailsSteps(
  fb: FormBuilder,
  professionalScientificHealthAssociation: ProfessionalScientificHealthAssociation = new ProfessionalScientificHealthAssociation(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'registration-data',
      label: 'ENTITY_PROFILE.GOVERNMENT.BASIC_INFORMATION',
      stepName: 'STEPS_MARK.STEP_1',
      component: EntitySharedMainDetailsComponent,
     requireValidForm: true,
      form: fb.group(professionalScientificHealthAssociation.registrationDataModel.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'location-data',
      label: 'COMPANY_REGISTER_ENTITY.ADDRESS_INFORMATION',
      stepName: 'STEPS_MARK.STEP_2',
      component: EntitySharedOfficeAddressComponent,
      requireValidForm: true,
      form: fb.group(professionalScientificHealthAssociation.locationDataModel.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },

    {
      id: 'account-data',
      label: 'HOST_VENUE.ACCOUNT_DATA',
      stepName: 'STEPS_MARK.STEP_3',
      component: EntitySharedAccountInfoComponent,
       requireValidForm: true,
      form: fb.group(professionalScientificHealthAssociation.accountDataModel.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'email-data',
      label: 'HOST_VENUE.DATA_VERIFICATION',
      stepName: 'STEPS_MARK.STEP_4',
      component: EntitySharedVerifyDataComponent,
       requireValidForm: true,
      form: fb.group(professionalScientificHealthAssociation.verifyDataModel.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'acceptance-data',
      label: 'HOST_VENUE.COMMITMENT_AND_CONDITIONS',
      stepName: 'STEPS_MARK.STEP_5',
      component: EntitySharedTermsAndConditionsComponent,
      requireValidForm: true,
      form: fb.group(professionalScientificHealthAssociation.acceptanceDataModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
