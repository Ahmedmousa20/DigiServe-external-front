import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { TranslateService } from '@ngx-translate/core';
import { RegistrationDataComponent } from './steps/registration-data/registration-data.component';
import { OfficeAddressComponent } from './steps/office-address/office-address.component';
import { LocationsDataComponent } from './steps/locations-data/locations-data.component';
import { AccountInfoComponent } from './steps/account-info/account-info.component';
import { VerifyDataComponent } from './steps/verify-data/verify-data.component';
import { TermsAndConditionsComponent } from './steps/terms-and-conditions/terms-and-conditions.component';
import { HostingVenue } from '@shared/models/auth/hosting-venue/hosting-venue';
// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';
// Factory function to create workshop steps with forms
export function createHostingVenuesSteps(
  fb: FormBuilder,
  hostingVenue: HostingVenue = new HostingVenue(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'registration-data',
      label: 'HOST_VENUE.REGISTRATION_DATA',
      stepName: 'STEPS_MARK.STEP_1',
      component: RegistrationDataComponent,
     requireValidForm: true,
      form: fb.group(hostingVenue.registrationDataModel.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'location-data',
      label: 'HOST_VENUE.HEADQUARTERS_ADDRESS',
      stepName: 'STEPS_MARK.STEP_2',
      component: OfficeAddressComponent,
      requireValidForm: true,
      form: fb.group(hostingVenue.locationDataModel.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'halls-data',
      label: 'HOST_VENUE.HEADQUARTERS_DATA',
      stepName: 'STEPS_MARK.STEP_3',
      component: LocationsDataComponent,
       requireValidForm: true,
      form: fb.group(hostingVenue.hallsDataModel.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'account-data',
      label: 'HOST_VENUE.ACCOUNT_DATA',
      stepName: 'STEPS_MARK.STEP_4',
      component: AccountInfoComponent,
       requireValidForm: true,
      form: fb.group(hostingVenue.accountDataModel.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'email-data',
      label: 'HOST_VENUE.DATA_VERIFICATION',
      stepName: 'STEPS_MARK.STEP_5',
      component: VerifyDataComponent,
       requireValidForm: true,
      form: fb.group(hostingVenue.verifyDataModel.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'acceptance-data',
      label: 'HOST_VENUE.COMMITMENT_AND_CONDITIONS',
      stepName: 'STEPS_MARK.STEP_6',
      component: TermsAndConditionsComponent,
      requireValidForm: true,
      form: fb.group(hostingVenue.acceptanceDataModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '6',
        headerClass: 'step-header-6',
      },
    },
  ]);
}
