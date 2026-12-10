import { GovernmentalOrganizationComponent } from './../../features/auth/register/entity/governmental-organization/governmental-organization.component';
// #region Imports
import { Routes } from '@angular/router';
import { AuthFlowGuard } from '@core/guards/reset-password-guard';
import { InquiryGuard } from '@core/guards/entity-type.guard';
import { ProfileResolver } from '@core/resolvers/Login/Profile.resolver';
import { RegisterSpeakerCitiesResolver } from '@core/resolvers/accounts/speakers/register-speaker-cities.resolver';
import { RegisterSpeakerCountryCodesResolver } from '@core/resolvers/accounts/speakers/register-speaker-country-codes.resolver';
import { RegisterSpeakerEventResolver } from '@core/resolvers/accounts/speakers/register-speaker-event.resolver';
import { I18nGuard } from '@core/guards/i18n.guard';
import { HostVenueResolver } from '@core/resolvers/host-venue/host-venue.resolver';
import { guestGuard } from '@core/guards/guest-guard';
import { verifyLicenseResolver } from '@core/resolvers/license/verify-license.resolver';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { charitableOrganizationEditResolver } from '@core/resolvers/accounts/charitable-organization-edit.resolver';
import { professionalScientificEditResolver } from '@core/resolvers/accounts/professional-scientific-edit.resolver';
import { trainingCenterEditResolver } from '@core/resolvers/accounts/training-center-edit.resolver';
import { hostingVenuesEditResolver } from '@core/resolvers/accounts/hosting-venues-edit.resolver';
import { governmentalEditResolver } from '@core/resolvers/accounts/governmental-edit.resolver';
import { speakerEditResolver } from '@core/resolvers/accounts/speakers/speaker-edit.resolver';
import { companyEditResolver } from '@core/resolvers/accounts/company-edit.resolver';
// #endregion

// #region Authentication Routes
export const authRoutes: Routes = [
  // #region Basic Authentication
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('../../features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'nafaz',
    loadComponent: () =>
      import('../../features/auth/nafaz-login/nafaz/nafaz.component').then((m) => m.NafazComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('../../features/auth/register/individual/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
      path: 'license-verify/:licenseNumber',
      resolve: {
      licenseVerificationResult: verifyLicenseResolver
  },
  loadComponent: () =>
      import('@features/license/license-verify/license-verify.component').then(
        (m) => m.LicenseVerifyComponent
      ),
  },
  // #endregion

  // #region Password Reset Flow
  {
    path: 'forget-password',
    loadComponent: () =>
      import('../../features/auth/forget-password/forget-password.component').then(
        (m) => m.ForgetPasswordComponent
      ),
  },
  {
    path: 'new-password',
    canActivate: [AuthFlowGuard],
    loadComponent: () =>
      import('../../features/auth/new-password/new-password.component').then(
        (m) => m.NewPasswordComponent
      ),
  },
  {
    path: 'email-reset-password',
    canActivate: [AuthFlowGuard],
    loadComponent: () =>
      import('../../features/auth/email-reset-password/email-reset-password.component').then(
        (m) => m.EmailResetPasswordComponent
      ),
  },
  {
    path: 'mobile-reset-password',
    loadComponent: () =>
      import('../../features/auth/mobile-reset-password/mobile-reset-password.component').then(
        (m) => m.MobileResetPasswordComponent
      ),
  },
  // #endregion

  // #region OTP Verification
  {
    path: 'otp',
    canActivate: [AuthFlowGuard],
    loadComponent: () =>
      import('../../features/auth/otp/otp.component').then((m) => m.OtpComponent),
  },
  {
    path: 'nafaz-confirmation',
    loadComponent: () =>
      import('../../features/auth/nafaz-login/nafaz-confirmation/nafaz-confirmation.component').then(
        (m) => m.NafazConfirmationComponent
      ),
  },
  {
    path: 'nafaz-confirmation-code/:code/:nationalId/:transactionId',
    loadComponent: () =>
      import('../../features/auth/nafaz-login/nafaz-confirmation-code/nafaz-confirmation-code.component').then(
        (m) => m.NafazConfirmationCodeComponent
      ),
  },

  {
    path: 'mobile-otp',
    loadComponent: () =>
      import('../../features/auth/mobile-otp/mobile-otp.component').then(
        (m) => m.MobileOtpComponent
      ),
  },
  // #endregion

  // #region Registration Flows
  {
    path: 'register-complete-data',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/individual/register-complete-data/register-complete-data.component').then(
            (m) => m.RegisterCompleteDataComponent
          ),
      },
    ],
  },
  {
    path: 'register-company',
    // canActivate: [InquiryGuard],
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/entity/company/entity-register-stepper/entity-register-stepper.component').then(
            (m) => m.EntityRegisterStepperComponent
          ),
      },
    ],
  },
  {
    path: 'register-company/edit/:requestNumber',
    resolve: { company: companyEditResolver },
    children: [
      {
        // Skip the commercial-register check (step 1) on edit; start at the address step.
        path: '',
        redirectTo: 'step/2',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/entity/company/entity-register-stepper/entity-register-stepper.component').then(
            (m) => m.EntityRegisterStepperComponent
          ),
      },
    ],
  },
  {
    path: 'comercial-register-verification',
    // canActivate: [InquiryGuard],
    loadComponent: () =>
      import('../../features/auth/register/entity/company/comercial-register-verification/comercial-register-verification.component').then(
        (m) => m.ComercialRegisterVerificationComponent
      ),
  },
  {
    path: 'private-sector-company',
    // canActivate: [InquiryGuard],
    loadComponent: () =>
      import('../../features/auth/register/entity/company/comercial-register-verification/comercial-register-verification.component').then(
        (m) => m.ComercialRegisterVerificationComponent
      ),
  },
  // #endregion
  {
    path: 'verify-entity',
    loadComponent: () =>
      import('../../features/auth/register/entity/hosting-venues/hosting-venues-verification/hosting-venues-verification.component').then(
        (m) => m.HostingVenuesVerificationComponent
      ),
  },
  {
    path: 'hosting-venues',
    data: { i18n: ['file-upload', 'workshop'] },
    canActivate: [I18nGuard],
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/entity/hosting-venues/hosting-venues-stepper/hosting-venues-stepper.component').then(
            (m) => m.HostingVenuesComponent
          ),
        resolve: {
          list: HostVenueResolver,
        },
      },
    ],
  },
  {
    path: 'hosting-venues/edit/:requestNumber',
    data: { i18n: ['file-upload', 'workshop'] },
    canActivate: [I18nGuard],
    resolve: {
      list: hostingVenuesEditResolver,
    },
    loadComponent: () =>
      import('../../features/auth/register/entity/hosting-venues/hosting-venues-stepper/hosting-venues-stepper.component').then(
        (m) => m.HostingVenuesComponent
      ),
  },
  {
    path: 'speaker-register',
    loadComponent: () =>
      import('../../features/auth/register/entity/speakers/speaker-register/speaker-register.component').then(
        (m) => m.SpeakerRegisterComponent
      ),
  },
  {
    path: 'account-link-success',
    loadComponent: () =>
      import('../../features/auth/register/entity/speakers/account-link-success/account-link-success.component').then(
        (m) => m.AccountLinkSuccessComponent
      ),
  },
  {
    path: 'speaker-register',
    data: { i18n: ['accounts/speakers', 'file-upload'] },
    canActivate: [I18nGuard],
    resolve: {
      cities: RegisterSpeakerCitiesResolver,
      countryCodes: RegisterSpeakerCountryCodesResolver,
      userProfile: ProfileResolver,
      eventLookups: RegisterSpeakerEventResolver,
    },
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/entity/speakers/speaker-register-stepper/speaker-register-stepper.component').then(
            (m) => m.SpeakerRegisterStepperComponent
          ),
      },
    ],
  },
  {
    path: 'speaker-register/edit/:requestNumber',
    data: { i18n: ['accounts/speakers', 'file-upload'] },
    canActivate: [I18nGuard],
    resolve: {
      cities: RegisterSpeakerCitiesResolver,
      countryCodes: RegisterSpeakerCountryCodesResolver,
      userProfile: ProfileResolver,
      eventLookups: RegisterSpeakerEventResolver,
      speakerEdit: speakerEditResolver,
    },
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/entity/speakers/speaker-register-stepper/speaker-register-stepper.component').then(
            (m) => m.SpeakerRegisterStepperComponent
          ),
      },
    ],
  },
  {
    path: 'governmental-organization',
    data: { i18n: ['accounts/governmentals', 'file-upload'] },
    canActivate: [I18nGuard],
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        loadComponent: () =>
          import('../../features/auth/register/entity/governmental-organization/governmental-organization.component').then(
            (m) => m.GovernmentalOrganizationComponent
          ),
      },
    ],
  },

  {
    path: 'governmental-organization/edit/:requestNumber',
    data: { i18n: ['accounts/governmentals', 'file-upload'] },
    canActivate: [I18nGuard],
    resolve: { governmental: governmentalEditResolver },
    loadComponent: () =>
      import('../../features/auth/register/entity/governmental-organization/governmental-organization.component').then(
        (m) => m.GovernmentalOrganizationComponent
      ),
  },

  //#region REGISTER ACCOUNTS
    {
    path: 'professional-scientific',
    data: {  roles: [ROLES_ENUM.APPLICANT] ,
       eventType: ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT,
     },
    loadComponent: () =>
      import('@features/auth/register/entity/professional-scientific/professional-scientific-stepper/professional-scientific-stepper.component').then(
        (m) => m.ProfessionalScientificStepperComponent
      ),
  },

  {
    path: 'professional-scientific/edit/:requestNumber',
    data: {  roles: [ROLES_ENUM.APPLICANT] ,
       eventType: ENTITIES_ENUM.PROFFESSIONAL_SCIENTIFIC_ACCOUNT,
     },
    resolve: { list: professionalScientificEditResolver },
    loadComponent: () =>
      import('@features/auth/register/entity/professional-scientific/professional-scientific-stepper/professional-scientific-stepper.component').then(
        (m) => m.ProfessionalScientificStepperComponent
      ),
  },

  {
    path: 'training-center',
    data: {  roles: [ROLES_ENUM.APPLICANT] ,
       eventType: ENTITIES_ENUM.TRAINING_CENTER,
     },
    loadComponent: () =>
      import('@features/auth/register/entity/training-course/training-center-stepper.component').then(
        (m) => m.TrainingCenterStepperComponent
      ),
  },

  {
    path: 'training-center/edit/:requestNumber',
    data: {  roles: [ROLES_ENUM.APPLICANT] ,
       eventType: ENTITIES_ENUM.TRAINING_CENTER,
     },
    resolve: { list: trainingCenterEditResolver },
    loadComponent: () =>
      import('@features/auth/register/entity/training-course/training-center-stepper.component').then(
        (m) => m.TrainingCenterStepperComponent
      ),
  },

    {
    path: 'chairitable-organization',
    data: {  roles: [ROLES_ENUM.APPLICANT] ,
       eventType: ENTITIES_ENUM.CHARITABLE_ORGANIZATION,
     },
    loadComponent: () =>
      import('@features/auth/register/entity/charitable-organization/charitable-organization-stepper.component').then(
        (m) => m.CharitableOrganizationStepperComponent
      ),
  },

  {
    path: 'chairitable-organization/edit/:requestNumber',
    data: {  roles: [ROLES_ENUM.APPLICANT] ,
       eventType: ENTITIES_ENUM.CHARITABLE_ORGANIZATION,
     },
    resolve: { list: charitableOrganizationEditResolver },
    loadComponent: () =>
      import('@features/auth/register/entity/charitable-organization/charitable-organization-stepper.component').then(
        (m) => m.CharitableOrganizationStepperComponent
      ),
  },
  // #endregion

];
// #endregion
