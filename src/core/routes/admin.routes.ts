import { TrainingCenterProfileComponent } from './../../features/user/training-center-profile/training-center-profile.component';
import { Seminar } from './../../shared/models/features/summit/seminar/seminar';
import { CommercialCancelletionComponent } from './../../features/pages/exhibition/commercial/commercial-cancellation/setting/commercial-cancelletion.component';
import { Commercial } from './../../shared/models/features/exhibition/commercial/commercial';

import { resolve } from 'node:path';
import { CommercialAttatchmentComponent } from '@features/pages/exhibition/commercial/steps/commercial-attatchment/commercial-attatchment.component';
// #region Imports
import { Routes, CanActivate } from '@angular/router';
import { authGuard } from '@core/guards/auth-guard';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { cityResolver } from '@core/resolvers/lookups/city.resolver';
import { ProfileResolver } from '@core/resolvers/Login/Profile.resolver';
import { UserLinkedAccountsResolver } from '@core/resolvers/Login/user-linked-accounts.resolver';
import { entityTypeResolver } from '@core/resolvers/setting/entity-type.resolver';
import { aboutUsResolver } from '@core/resolvers/lookups/about-us.resolver';
import { ServiceResolver } from '@core/resolvers/Master/Service.resolver';
import { LinkedAccountResolver } from '@core/resolvers/Orders/LinkedAccount.resolver';
import { InquiryGuard } from '@core/guards/entity-type.guard';

import {
  gatheringWithLookupsResolver,
  gatheringDraftWithLookupsResolver,
  gatheringCloneWithLookupsResolver,
} from '@core/resolvers/gathering/gathering.resolver';
import {
  gatheringPlaceResolver,
  gatheringGetPagedResolver,
  gatheringModificationGetPagedResolver,
  GatheringDraftResolver,
} from '@core/resolvers/gatheringModification/gatheringModification.resolver';
import { InformativeResolver } from '@core/resolvers/exhibition/informative/informative.resolver';
import {
  CancellationDraftResolver,
  CancellationGetPagedResolver,
  loadEnumValuesResolver,
  SystemSettingsResolver,
  WorkshopDraftResolver,
  workshopGetPagedResolver,
  workshopPlaceResolver,
} from '@core/resolvers/workshopModification/workshopModification.resolver';
import {
  informativCancellationResolver,
  informativeModificationResolver,
} from '@core/resolvers/exhibition/informative-modifiction/informative-modification.resolver';
import { ApplicationInboxResolver } from '@core/resolvers/services/applicationInboxRequest.resolver';
import { workshopPreviewResolver } from '@core/resolvers/workshop/workshop/preview.resolver';
import { gatheringPreviewResolver } from '@core/resolvers/gathering/workshop/preview.resolver';
import { workshopModificationSummaryResolver } from '@core/resolvers/services/meetings/workshop-modification-summary.resolver';
import { applicantCancellationResolver } from '@core/resolvers/services/cancellation/employee-cancellation.resolver';
import { initialRedirectGuard } from '@core/guards/initial-redirect.guard';
import { InitialRedirectComponent } from '@shared/redirect/InitialRedirectComponent.component';

import { CommercialResolver } from '@core/resolvers/exhibition/commercial/commercial-resolver';

import {
  internshipCloneWithLookupsResolver,
  internshipDraftWithLookupsResolver,
  internshipWithLookupsResolver,
} from '@core/resolvers/internship/internship.resolver';
import {
  InternshipDraftResolver,
  internshipGetPagedResolver,
  internshipPlaceResolver,
  internshipModificationDraftResolver,
} from '@core/resolvers/internshipModification/internshipModification.resolver';
import {
  SystemSettingsResolver as internshipSystemSettingsResolver,
  CancellationGetPagedResolver as internshipCancellationGetPagedResolver,
} from '@core/resolvers/internshipModification/internshipModification.resolver';
import { InternshipPreviewResolver } from '@core/resolvers/internship/internship/preview.resolver';
import { lectureModificationResolver } from '@core/resolvers/meeting/lecture-modification.resolver';
import { I18nGuard } from '@core/guards/i18n.guard';
import { HealthGuard } from '@core/guards/health-check.guard';
import {
  lectureDraftWithLookupsResolver,
  lectureWithLookupsResolver,
} from '@core/resolvers/lecture/lecture.resolver';
import {
  LectureDraftResolver,
  lectureGetPagedResolver,
  lectureModificationGetPagedResolver,
  lecturePlaceResolver,
} from '@core/resolvers/lecture/lecture.Modification.resolver';
import { lectureModificationSummaryResolver } from '@core/resolvers/services/meetings/Lecture/lecture-modification-summary.resolver';

import { internshipModificationSummaryResolver } from '@core/resolvers/services/meetings/internship-modification-summary.resolver';
import { RequestActionLogsResolver } from '@core/resolvers/requestActionLogs/requestActionLogs.resolver';
import { commercialDetailsResolver } from '@core/resolvers/exhibition/commercial/commercial-details.resolver';
import { CommercialModificationResolver } from '@core/resolvers/exhibition/commercial/commercial-modification.resolver';
import { ConsumptiveResolver } from '@core/resolvers/exhibition/consumptive/consumptive.resolver';
import { ForumResolver } from '@core/resolvers/summit/forum/forum.resolver';
import { consumptiveDetailsResolver } from '@core/resolvers/exhibition/consumptive/consumptive-details.resolver';
import { ConsumptiveModificationResolver } from '@core/resolvers/exhibition/consumptive/consumptive-modification.resolver';
import { ForumModificationResolver } from '@core/resolvers/summit/forum/forum-modification.resolver';
import { conferenceResolver } from '@core/resolvers/summit/conference/conference.resolver';
import { AccompanyingCommercialResolver } from '@core/resolvers/summit/accompanying-commercial/accompanying-commercial.resolver';
import { ConferenceModificationResolver } from '@core/resolvers/summit/conference/conference-modification.resolver';
import { AccompanyingCommercialDetailsResolver } from '@core/resolvers/summit/accompanying-commercial/accompanying-commercial-details.resolver';
import { AccompanyingCommercialModificationResolver } from '@core/resolvers/summit/accompanying-commercial/accompanying-commercial-modification.resolver';
import { ConferenceDetailsResolver } from '@core/resolvers/summit/conference/conference-details.resolver';
import { AccompanyingConsumptiveResolver } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive.resolver';
import { conferenceDetailsResolver } from '@core/interceptors/model-interceptors/summit/conference/conference-details.resolver';
import { AccompanyingConsumptiveDetailsResolver } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive-details.resolver';
import { AccompanyingConsumptiveModificationResolver } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive-modification.resolver';
import { ForumDetailsResolver } from '@core/resolvers/summit/forum/forum-details.resolver';
import { SeminarResolver } from '@core/resolvers/summit/seminar/seminar.resolver';
import { ResolverCheckDataGuard } from '@core/guards/resolver-check-data.guard';
import { SeminarDetailsResolver } from '@core/resolvers/summit/seminar/seminar-details.resolver';
import { SeminarModificationResolver } from '@core/resolvers/summit/seminar/seminar-modification.resolver';
import { gatheringModificationSummaryResolver } from '@core/resolvers/gathering/gathering-modification-summary.resolver';
import { ProfileDataResolver } from '@core/resolvers/Orders/profile-data.resolver';
import { WorkshopResolver } from '@core/resolvers/meeting/workshop/workshop.resolver';
import { informativeDetailsResolver } from '@core/resolvers/exhibition/informative/informative-details.resolver';
import { InformativeModificationPreviewResolver } from '@core/resolvers/exhibition/informative/informative-modifiction/informative-modification-preview.resolver';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';
import { validLinkedAccountGuard } from '@core/guards/valid-linked-account-guard';
// #endregion

// #region Admin Routes
export const adminRoutes: Routes = [
  // #region Default Route
  {
    path: '',
    component: InitialRedirectComponent,
    canActivate: [initialRedirectGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    pathMatch: 'full',
  },
  // #endregion

  // #region Home Routes
  {
    path: 'home-individual',
    resolve: { list: entityTypeResolver, linkedAccounts: UserLinkedAccountsResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/home/home-individual/home-individual.component').then(
        (m) => m.HomeIndividualComponent
      ),
  },
  {
    path: 'home-account-pending/:id',
    resolve: { list: LinkedAccountResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/home/home-account-pending/home-account-pending.component').then(
        (m) => m.HomeAccountPendingComponent
      ),
  },
  {
    path: 'entity-home',
    resolve: { list: ServiceResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    canActivate: [validLinkedAccountGuard],
    loadComponent: () =>
      import('@features/home/entity-home/entity-home.component').then((m) => m.EntityHomeComponent),
  },
  // #endregion

  // #region Admin-Only Routes
  {
    path: 'city',
    // canActivate: [authGuard],
    // data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: { list: cityResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/lookups/city/city-list/city-list.component').then(
        (m) => m.CityListComponent
      ),
  },
  {
    path: 'test',
    // canActivate: [authGuard],
    // data: { roles: [ROLES_ENUM.APPLICANT] },
    // resolve: { list: cityResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('../../app/test-interceptor/test-interceptor.component').then(
        (m) => m.TestInterceptorComponent
      ),
  },
  // #endregion

  // #region User Profile Routes
  {
    path: 'profile',
    canActivate: [authGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: { list: ProfileResolver },
    loadComponent: () =>
      import('@features/user/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'companies-profile',
    canActivate: [authGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: { profileData: ProfileDataResolver },
    loadComponent: () =>
      import('@features/user/companies-profile/companies-profile.component').then(
        (m) => m.CompaniesProfileComponent
      ),
  },
  {
    path: 'hosting-venues-profile',
    canActivate: [authGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: { profileData: ProfileDataResolver },
    loadComponent: () =>
      import('@features/user/hosting-venues-profile/hosting-venues-profile.component').then(
        (m) => m.HostingVenuesProfileComponent
      ),
  },
  {
    path: 'speaker-profile',
    canActivate: [authGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: { profileData: ProfileDataResolver },
    loadComponent: () =>
      import('@features/user/speaker-profile/speaker-profile.component').then(
        (m) => m.SpeakerProfileComponent
      ),
  },
  {
    path: 'government-profile',
    resolve: { profileData: ProfileDataResolver },
    data: {
      i18n: ['internship', 'workshop', 'shared/manager', 'file-upload', 'accounts/governmentals'],
      roles: [ROLES_ENUM.APPLICANT],
    },
    canActivate: [I18nGuard],

    loadComponent: () =>
      import('@features/user/government-profile/government-profile.component').then(
        (m) => m.GovernmentProfileComponent
      ),
  },
  {
    path: 'professional-scientific-profile',
    resolve: { profileData: ProfileDataResolver },
    data: {
      i18n: ['internship', 'workshop', 'shared/manager', 'file-upload', 'accounts/governmentals'],
      roles: [ROLES_ENUM.APPLICANT],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/user/professional-scientific-profile/professional-scientific-profile.component').then(
        (m) => m.ProfessionalScientificProfileComponent
      ),
  },
    {
    path: 'training-center-profile',
    resolve: { profileData: ProfileDataResolver },
    data: {
      i18n: ['internship', 'workshop', 'shared/manager', 'file-upload', 'accounts/governmentals'],
      roles: [ROLES_ENUM.APPLICANT],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/user/training-center-profile/training-center-profile.component').then(
        (m) => m.TrainingCenterProfileComponent
      ),
  },
  {
    path: 'charitable-organization-profile',
    resolve: { profileData: ProfileDataResolver },
    data: {
      i18n: ['internship', 'workshop', 'shared/manager', 'file-upload', 'accounts/governmentals'],
      roles: [ROLES_ENUM.APPLICANT],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/user/charitable-organization-profile/charitable-organization-profile.component').then(
        (m) => m.CharitableOrganizationProfileComponent
      ),
  },
  {
    path: 'edit-profile',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/user/edit-profile/edit-profile.component').then(
        (m) => m.EditProfileComponent
      ),
  },
  {
    path: 'change-password',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/user/change-password/change-password.component').then(
        (m) => m.ChangePasswordComponent
      ),
  },
  {
    path: 'edit-phone',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@shared/edit-phone/edit-phone.component').then((m) => m.EditPhoneComponent),
  },
  // #endregion

  // #region Information Routes
  {
    path: 'about-us',
    resolve: { list: aboutUsResolver },
    loadComponent: () =>
      import('@features/user/about-us/about-us.component').then((m) => m.AboutUsComponent),
  },
  // #endregion

  // #region Workshop Routes
  // {
  //   path: 'workshop',
  //   data: { i18n: ['workshop', 'file-upload', 'shared/manager'] },
  //   canActivate: [I18nGuard],
  //   children: [
  //     {
  //       path: '',
  //       resolve: {
  //         resolvedData: workshopWithLookupsResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import('@features/pages/meeting/workshop/workshop.component').then(
  //           (m) => m.WorkshopComponent
  //         ),
  //     },
  //     {
  //       path: 'edit/:requestNumber',
  //       resolve: {
  //         resolvedData: workshopWithLookupsResolver,
  //         requestActionLogs: RequestActionLogsResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import('@features/pages/meeting/workshop/workshop.component').then(
  //           (m) => m.WorkshopComponent
  //         ),
  //     },
  //     {
  //       path: 'draft/:requestNumber',
  //       resolve: {
  //         resolvedData: workshopDraftWithLookupsResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import('@features/pages/meeting/workshop/workshop.component').then(
  //           (m) => m.WorkshopComponent
  //         ),
  //     },
  //     {
  //       path: 'clone/:requestNumber',
  //       resolve: {
  //         resolvedData: workshopCloneWithLookupsResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import('@features/pages/meeting/workshop/workshop.component').then(
  //           (m) => m.WorkshopComponent
  //         ),
  //     },
  //   ],
  // },
  // {
  //   path: 'workshop/:requestNumber',
  //   data: { i18n: ['workshop', 'file-upload', 'shared/manager'] },
  //   canActivate: [I18nGuard],
  //   children: [
  //     //modification routes
  //     {
  //       path: 'modification/create',
  //       resolve: {
  //         workshopDetailsAndLookups: workshopPlaceResolver,
  //         SystemSettings: SystemSettingsResolver,
  //         // loadEnumValuesResolver: loadEnumValuesResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import(
  //           '@features/pages/meeting/workshop/workshop-modification/workshop-modification.component'
  //         ).then((m) => m.WorkshopModificationComponent),
  //     },
  //     {
  //       path: 'modification/update/:workshopModificationRequestNumber',
  //       resolve: {
  //         workshopDetailsAndLookups: workshopPlaceResolver,
  //         SystemSettings: SystemSettingsResolver,
  //         // workshopModification: workshopModificationGetPagedResolver,
  //         // loadEnumValuesResolver: loadEnumValuesResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import(
  //           '@features/pages/meeting/workshop/workshop-modification/workshop-modification.component'
  //         ).then((m) => m.WorkshopModificationComponent),
  //     },

  //     // draft
  //     {
  //       path: 'modification/draft/:requestNumber',
  //       resolve: {
  //         workshopDetails: workshopGetPagedResolver,
  //         SystemSettings: SystemSettingsResolver,
  //         WorkshopDraft: WorkshopDraftResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import(
  //           '@features/pages/meeting/workshop/workshop-modification/workshop-modification.component'
  //         ).then((m) => m.WorkshopModificationComponent),
  //     },
  //     //cancellation routes
  //     {
  //       path: 'cancellation/create',
  //       resolve: { workshopDetails: workshopGetPagedResolver },

  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import(
  //           '@features/pages/meeting/workshop/workshop-cancel/workshop-cancelletion.component'
  //         ).then((m) => m.WorkshopCancelletionComponent),
  //     },

  //     {
  //       path: 'cancellation/update/:CancellationrequestNumber',
  //       resolve: {
  //         workshopDetails: workshopGetPagedResolver,
  //         SystemSettings: SystemSettingsResolver,
  //         CancellationDetails: CancellationGetPagedResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import(
  //           '@features/pages/meeting/workshop/workshop-cancel/workshop-cancelletion.component'
  //         ).then((m) => m.WorkshopCancelletionComponent),
  //     },
  //     {
  //       path: 'cancellation/draft/:requestNumber',
  //       resolve: {
  //         workshopDetails: workshopGetPagedResolver,
  //         SystemSettings: SystemSettingsResolver,
  //         draftDetails: CancellationDraftResolver,
  //       },
  //       data: { roles: [ROLES_ENUM.APPLICANT] },
  //       loadComponent: () =>
  //         import(
  //           '@features/pages/meeting/workshop/workshop-cancel/workshop-cancelletion.component'
  //         ).then((m) => m.WorkshopCancelletionComponent),
  //     },
  //   ],
  // },
  // #region internship Routes
  {
    path: 'internship',
    data: { i18n: ['internship', 'workshop', 'shared/manager', 'file-upload'] },
    canActivate: [I18nGuard],
    children: [
      {
        path: '',
        resolve: {
          resolvedData: internshipWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
      },
      {
        path: ':requestNumber/cancellation/create',
        resolve: {
          internshipDetails: internshipGetPagedResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship-cancel/internship-cancelletion.component').then(
            (m) => m.InternshipCancelletionComponent
          ),
      },
      {
        path: 'edit/:requestNumber',
        resolve: {
          resolvedData: internshipWithLookupsResolver,
          requestActionLogs: RequestActionLogsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
      },
      {
        path: 'draft/:requestNumber',
        resolve: {
          resolvedData: internshipDraftWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
      },
      {
        path: 'clone/:requestNumber',
        resolve: {
          resolvedData: internshipCloneWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
      },
    ],
  },
  {
    path: 'internship-modification/:requestNumber',
    data: { i18n: ['internship', 'workshop', 'shared/manager', 'file-upload'] },
    canActivate: [I18nGuard],
    children: [
      // Modification routes
      {
        path: 'modification/create',
        resolve: {
          internshipDetailsAndLookups: internshipPlaceResolver,
          systemSettings: internshipSystemSettingsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship-modification/internship-modification.component').then(
            (m) => m.InternshipModificationComponent
          ),
      },
      {
        path: 'modification/update/:internshipModificationRequestNumber',
        resolve: {
          internshipDetailsAndLookups: internshipPlaceResolver,
          systemSettings: internshipSystemSettingsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship-modification/internship-modification.component').then(
            (m) => m.InternshipModificationComponent
          ),
      },
      {
        path: 'modification/draft/:modificationRequestNumber',
        resolve: {
          internshipDetailsAndLookups: internshipPlaceResolver,
          systemSettings: internshipSystemSettingsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship-modification/internship-modification.component').then(
            (m) => m.InternshipModificationComponent
          ),
      },

      {
        path: 'cancellation/update/:cancellationRequestNumber',
        resolve: {
          internshipDetails: internshipGetPagedResolver,
          SystemSettings: internshipSystemSettingsResolver,
          CancellationDetails: internshipCancellationGetPagedResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship-cancel/internship-cancelletion.component').then(
            (m) => m.InternshipCancelletionComponent
          ),
      },
      {
        path: 'cancellation/draft/:cancellationRequestNumber',
        resolve: {
          internshipDetails: internshipGetPagedResolver,
          SystemSettings: internshipSystemSettingsResolver,
          draftDetails: InternshipDraftResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/internship/internship-cancel/internship-cancelletion.component').then(
            (m) => m.InternshipCancelletionComponent
          ),
      },
    ],
  },
  {
    path: 'internship-modification/draft/:requestNumber',
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      i18n: ['internship', 'workshop', 'shared/manager', 'file-upload'],
    },
    canActivate: [I18nGuard],
    resolve: {
      internshipDetailsAndLookups: internshipModificationDraftResolver,
      systemSettings: internshipSystemSettingsResolver,
    },
    loadComponent: () =>
      import('@features/pages/meeting/internship/internship-modification/internship-modification.component').then(
        (m) => m.InternshipModificationComponent
      ),
  },
  // #endregion
  // #regon Lecture Order Routes
  {
    path: 'lecture',
    data: { i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    children: [
      {
        path: '',
        resolve: {
          resolvedData: lectureWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('../../features/pages/meeting/lecture/lecture_new/lecture-steper.component').then(
            (m) => m.LectureSteperComponent
          ),
      },
      {
        path: 'edit/:requestNumber',
        resolve: {
          resolvedData: lectureWithLookupsResolver,
          requestActionLogs: RequestActionLogsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('../../features/pages/meeting/lecture/lecture_new/lecture-steper.component').then(
            (m) => m.LectureSteperComponent
          ),
      },
      {
        path: 'draft/:requestNumber',
        resolve: {
          resolvedData: lectureDraftWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('../../features/pages/meeting/lecture/lecture_new/lecture-steper.component').then(
            (m) => m.LectureSteperComponent
          ),
      },
      {
        path: 'clone/:requestNumber',
        redirectTo: '/lecture-v1/copy/:requestNumber/step/1',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'lecture/:requestNumber',
    data: { i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    children: [
      //modification routes
      {
        path: 'modification/create',
        resolve: {
          lectureDetailsAndLookups: lecturePlaceResolver,
          SystemSettings: SystemSettingsResolver,
          // loadEnumValuesResolver: loadEnumValuesResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/lecture/lecture_modification/lecture-modification-steper.component').then(
            (m) => m.LectureModificationSteperComponent
          ),
      },
      {
        path: 'modification/update/:lectureModificationRequestNumber',
        resolve: {
          lectureDetailsAndLookups: lecturePlaceResolver,
          SystemSettings: SystemSettingsResolver,
          lecturModification: lectureModificationGetPagedResolver,
          loadEnumValuesResolver: loadEnumValuesResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/lecture/lecture_modification/lecture-modification-steper.component').then(
            (m) => m.LectureModificationSteperComponent
          ),
      },

      // draft
      {
        path: 'modification/draft/:requestNumber',
        resolve: {
          lectureDetails: lectureGetPagedResolver,
          SystemSettings: SystemSettingsResolver,
          LectureDraft: LectureDraftResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/lecture/lecture_modification/lecture-modification-steper.component').then(
            (m) => m.LectureModificationSteperComponent
          ),
      },
    ],
  },
  //////////////////////  Lecture  //////////////////////
  {
    path: 'lecture-cancellation/:lectureRequestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/lecture/lecture-cancellation/setting/lecture-cancelletion.component').then(
        (m) => m.LectureCancelletionComponent
      ),
    resolve: {
      lectureDetails: lectureModificationResolver,
    },
  },
  {
    path: 'lecture-cancellation/:lectureRequestNumber/cancellation/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/lecture/lecture-cancellation/setting/lecture-cancelletion.component').then(
        (m) => m.LectureCancelletionComponent
      ),
    resolve: {
      lectureDetails: lectureModificationResolver,
      SystemSettings: internshipSystemSettingsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },

  {
    path: 'lecture-preview/:lectureRequestNumber/preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      lectureDetails: lectureModificationResolver,
    },
    loadComponent: () =>
      import('@features/pages/meeting/lecture/lecture-preview/lecture-preview.component').then(
        (m) => m.LecturePreviewComponent
      ),
  },

  {
    path: 'lecture-modification-preview/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      lectureModificationDetails: lectureModificationSummaryResolver,
    },
    loadComponent: () =>
      import('@features/pages/meeting/lecture/lecture-modification-preview/lecture-modification-preview.component').then(
        (m) => m.LectureModificationPreviewComponent
      ),
  },

  //////////////////////
  //#endregion
  // #region Gathering Routes
  {
    path: 'gathering',
    data: { i18n: ['gathering', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    children: [
      {
        path: '',
        resolve: {
          resolvedData: gatheringWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
      },
      {
        path: 'edit/:requestNumber',
        resolve: {
          resolvedData: gatheringWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
      },
      {
        path: 'draft/:requestNumber',
        resolve: {
          resolvedData: gatheringDraftWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
      },
      {
        path: 'clone/:requestNumber',
        resolve: {
          resolvedData: gatheringCloneWithLookupsResolver,
        },
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
      },
    ],
  },
  {
    path: 'gathering/:requestNumber',
    data: { i18n: ['gathering', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    children: [
      // modification routes
      {
        path: 'modification/create',
        resolve: {
          gatheringDetailsAndLookups: gatheringPlaceResolver,
          SystemSettings: SystemSettingsResolver,
        },
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['gathering', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering-modification/gathering-modification.component').then(
            (m) => m.GatheringModificationComponent
          ),
      },
      {
        path: 'modification/update/:gatheringModificationRequestNumber',
        resolve: {
          gatheringDetailsAndLookups: gatheringPlaceResolver,
          SystemSettings: SystemSettingsResolver,
        },
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['gathering', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering-modification/gathering-modification.component').then(
            (m) => m.GatheringModificationComponent
          ),
      },
      {
        path: 'modification/draft/:requestNumber',
        resolve: {
          gatheringDetails: gatheringGetPagedResolver,
          SystemSettings: SystemSettingsResolver,
          GatheringDraft: GatheringDraftResolver,
        },
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['gathering', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering-modification/gathering-modification.component').then(
            (m) => m.GatheringModificationComponent
          ),
      },
      // cancellation routes
      {
        path: 'cancellation/create',
        resolve: { gatheringDetails: gatheringGetPagedResolver },
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['gathering', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering-cancel/gathering-cancelletion.component').then(
            (m) => m.GatheringCancelletionComponent
          ),
      },
      {
        path: 'cancellation/update/:CancellationrequestNumber',
        resolve: {
          gatheringDetails: gatheringGetPagedResolver,
          SystemSettings: SystemSettingsResolver,
          CancellationDetails: CancellationGetPagedResolver,
        },
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['gathering', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering-cancel/gathering-cancelletion.component').then(
            (m) => m.GatheringCancelletionComponent
          ),
      },
      {
        path: 'cancellation/draft/:requestNumber',
        resolve: {
          gatheringDetails: gatheringGetPagedResolver,
          SystemSettings: SystemSettingsResolver,
          draftDetails: CancellationDraftResolver,
        },
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['gathering', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meeting/gathering/gathering-cancel/gathering-cancelletion.component').then(
            (m) => m.GatheringCancelletionComponent
          ),
      },
    ],
  },
  // #endregion

  // #region Order Routes

  {
    path: 'order-details/:id',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/order-details/order-details.component').then(
        (m) => m.OrderDetailsComponent
      ),
  },
  // #endregion

  // #region Customer Service Routes
  {
    path: 'customer-service-order',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/customer-service/customer-service-order/customer-service-order.component').then(
        (m) => m.CustomerServiceOrderComponent
      ),
  },
  {
    path: 'customer-service-details/:id',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/customer-service/customer-service-details/customer-service-details.component').then(
        (m) => m.CustomerServiceDetailsComponent
      ),
  },
  // #endregion
  // #region informative-modification Routes
  {
    path: 'informative-modification-v1',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'informative',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative-modification-v2/informative-modification-v2.component').then(
            (m) => m.InformativeModificationV2Component
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },
  {
    path: 'informative-modification/:informativeId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'informative',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative-modification-v2/informative-modification-v2.component').then(
            (m) => m.InformativeModificationV2Component
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },
  {
    path: 'informative-modification/update/:updateInformativeModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'informative',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative-modification-v2/informative-modification-v2.component').then(
            (m) => m.InformativeModificationV2Component
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },

  //#endregion
  // informative Modification Preview
  {
    path: 'informative-modification-preview/:requestNumber',
    resolve: {
      list: InformativeModificationPreviewResolver,
    },
    canActivate: [I18nGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/informative-modification-v2/informative-modification-v2-preview/informative-modification-v2-preview.component').then(
        (m) => m.InformativeModificationV2PreviewComponent
      ),
  },

  {
    path: 'informative-cancellation/:requestNumber',
    //canActivate: [InformativeStartGuard],
    children: [
      // ------------------------------
      // CREATE MODE
      // /informative-modification/1008/create/step/1
      // ------------------------------
      {
        path: 'create',
        data: { roles: [ROLES_ENUM.APPLICANT] },
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative-cancellation/informative-cancelletion.component').then(
            (m) => m.InformativeCancelletionComponent
          ),
        resolve: {
          modificationContext: informativeDetailsResolver,
        },
      },

      // ------------------------------
      // EDIT MODE
      // /informative-modification/1008/edit/33/step/1
      // ------------------------------
      {
        path: 'edit/:modificationId',
        children: [
          {
            path: '',
            redirectTo: 'step/1',
            pathMatch: 'full',
          },
          {
            path: 'step/:stepNumber',
            data: { roles: [ROLES_ENUM.APPLICANT] },
            loadComponent: () =>
              import('@features/pages/exhibition/informative/informative-modification/informative-modification-stepper/informative-modification-stepper.component').then(
                (m) => m.InformativeModificationStepperComponent
              ),
            resolve: {
              modificationContext: informativeModificationResolver,
            },
          },
        ],
      },
      // ------------------------------
      // EDIT DRAFT
      // /informative-modification/1008/draft/97a31fc8-048b-4b3f-9cb0-5117f0e22253/step/1
      // ------------------------------
      {
        path: 'draft/:requestNumber',
        children: [
          {
            path: '',
            redirectTo: 'step/1',
            pathMatch: 'full',
          },
          {
            path: 'step/:stepNumber',
            data: { roles: [ROLES_ENUM.APPLICANT] },
            loadComponent: () =>
              import('@features/pages/exhibition/informative/informative-modification/informative-modification-stepper/informative-modification-stepper.component').then(
                (m) => m.InformativeModificationStepperComponent
              ),
            resolve: {
              modificationContext: informativeModificationResolver,
            },
          },
        ],
      },
    ],
  },
  {
    path: 'informative-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/informative-cancellation/informative-cancelletion.component').then(
        (m) => m.InformativeCancelletionComponent
      ),
    resolve: {
      modificationContext: informativeDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },

  // #endregion
  // #region Verification Routes
  {
    path: 'comercial-register-verification',
    canActivate: [InquiryGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/auth/register/entity/company/comercial-register-verification/comercial-register-verification.component').then(
        (m) => m.ComercialRegisterVerificationComponent
      ),
  },
  {
    path: 'private-sector-company',
    canActivate: [InquiryGuard],
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/auth/register/entity/company/comercial-register-verification/comercial-register-verification.component').then(
        (m) => m.ComercialRegisterVerificationComponent
      ),
  },
  //#region Create Informative
  {
    path: 'informative',

    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['workshop', 'file-upload', 'shared/manager'],
          eventType: 'informative',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative.component').then(
            (m) => m.InformativeComponent
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },
  {
    path: 'informative/:informativeId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['workshop', 'file-upload', 'shared/manager'],
          eventType: 'informative',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative.component').then(
            (m) => m.InformativeComponent
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },
  // draft informative
  {
    path: 'informative/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['workshop', 'file-upload', 'shared/manager'],
          eventType: 'informative',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative.component').then(
            (m) => m.InformativeComponent
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },
  // copy informative
  {
    path: 'informative/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['workshop', 'file-upload', 'shared/manager'],
          eventType: 'informative',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/informative/informative.component').then(
            (m) => m.InformativeComponent
          ),
        resolve: {
          list: InformativeResolver,
        },
      },
    ],
  },
  //#region   Commercial
  {
    path: 'commercial',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        // data: { roles: [ROLES_ENUM.APPLICANT] },
        data: { i18n: ['workshop', 'file-upload', 'shared/manager'], eventType: 'commercial' },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/exhibition/commercial/commercial.component').then(
            (m) => m.CommercialComponent
          ),
        resolve: {
          list: CommercialResolver,
        },
      },
    ],
  },
  {
    path: 'commercial/:commercialId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'commercial',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/commercial/commercial.component').then(
            (m) => m.CommercialComponent
          ),
        resolve: {
          list: CommercialResolver,
        },
      },
    ],
  },
  {
    path: 'commercial/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'commercial',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/commercial/commercial.component').then(
            (m) => m.CommercialComponent
          ),
        resolve: {
          list: CommercialResolver,
        },
      },
    ],
  },
  {
    path: 'commercial/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'commercial',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/commercial/commercial.component').then(
            (m) => m.CommercialComponent
          ),
        resolve: {
          list: CommercialResolver,
        },
      },
    ],
  },

  {
    path: 'commercial-modification/:commercialId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'commercial',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/commercial/commercial-modification/commercial-modification.component').then(
            (m) => m.CommercialModificationComponent
          ),
        resolve: {
          list: CommercialResolver,
        },
      },
    ],
  },

  // update modification
  {
    path: 'commercial-modification/update/:updateCommercialModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'commercial',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/commercial/commercial-modification/commercial-modification.component').then(
            (m) => m.CommercialModificationComponent
          ),
        resolve: {
          list: CommercialResolver,
        },
      },
    ],
  },
  {
    path: 'commercial-modification-preview/:requestNumber',
    resolve: { list: CommercialModificationResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], eventType: 'commercial' },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-modification/commercial-modification-preview/commercial-modification-preview.component').then(
        (m) => m.CommercialModificationPreviewComponent
      ),
  },
  //#endregion
  //#region  Forum
  {
    path: 'forum',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          i18n: ['workshop', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/forum/forum.component').then((m) => m.ForumComponent),
        resolve: {
          list: ForumResolver,
        },
      },
    ],
  },
  {
    path: 'forum/:forumId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/forum/forum.component').then((m) => m.ForumComponent),
        resolve: {
          list: ForumResolver,
        },
      },
    ],
  },
  {
    path: 'forum/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/forum/forum.component').then((m) => m.ForumComponent),
        resolve: {
          list: ForumResolver,
        },
      },
    ],
  },
  {
    path: 'forum/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/forum/forum.component').then((m) => m.ForumComponent),
        resolve: {
          list: ForumResolver,
        },
      },
    ],
  },
  {
    path: 'forum-details/:requestNumber',
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      eventType: 'forum',
      i18n: ['file-upload', 'shared/manager', 'workshop'],
    },
    canActivate: [I18nGuard],
    resolve: {
      data: ForumDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/summit/forum/forum-preview/forum-details/forum-details.component').then(
        (m) => m.ForumDetailsComponent
      ),
  },
  {
    path: 'forum-modification',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/forum/forum-modification/forum-modification.component').then(
            (m) => m.ForumModificationComponent
          ),
        resolve: {
          list: ForumModificationResolver,
        },
      },
    ],
  },
  {
    path: 'forum-modification/:forumId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/forum/forum-modification/forum-modification.component').then(
            (m) => m.ForumModificationComponent
          ),
        resolve: {
          list: ForumResolver,
        },
      },
    ],
  },

  // update modification
  {
    path: 'forum-modification/update/:updateForumModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'forum',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/forum/forum-modification/forum-modification.component').then(
            (m) => m.ForumModificationComponent
          ),
        resolve: {
          list: ForumResolver,
        },
      },
    ],
  },
  {
    path: 'forum-cancellation/:requestNumber/create',
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      eventType: 'forum',
      i18n: ['file-upload', 'shared/manager', 'workshop'],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/summit/forum/forum-cancellation/setting/forum-cancellation.component').then(
        (m) => m.ForumCancellationComponent
      ),
    resolve: {
      forumDetails: ForumDetailsResolver,
    },
  },
  {
    path: 'forum-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/forum/forum-cancellation/setting/forum-cancellation.component').then(
        (m) => m.ForumCancellationComponent
      ),
    resolve: {
      forumDetails: ForumDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },
  {
    path: 'forum-modification-preview/:updateForumModificationRequestNumber',
    resolve: { list: ForumModificationResolver },
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      i18n: ['file-upload', 'shared/manager', 'workshop'],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/summit/forum/forum-modification/forum-modification-preview/forum-modification-preview.component').then(
        (m) => m.ForumModificationPreviewComponent
      ),
  },
  {
    path: 'commercial-modification-preview/:requestNumber',
    resolve: { list: CommercialModificationResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-modification/commercial-modification-preview/commercial-modification-preview.component').then(
        (m) => m.CommercialModificationPreviewComponent
      ),
  },
  //#endregion

  //#region CONSUMBTIVE
  {
    path: 'consumptive',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        // data: { roles: [ROLES_ENUM.APPLICANT] },
        data: { i18n: ['workshop', 'file-upload', 'shared/manager'], eventType: 'consumptive' },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/exhibition/consumptive/consumptive.component').then(
            (m) => m.ConsumptiveComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'consumptive/:consumptiveId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'consumptive',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/consumptive/consumptive.component').then(
            (m) => m.ConsumptiveComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'consumptive/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'consumptive',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/consumptive/consumptive.component').then(
            (m) => m.ConsumptiveComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'consumptive/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'consumptive',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/consumptive/consumptive.component').then(
            (m) => m.ConsumptiveComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'consumptive-modification',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'consumptive',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/consumptive/consumptive-modification/consumptive-modification.component').then(
            (m) => m.ConsumptiveModificationComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'consumptive-modification/:consumptiveId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'consumptive',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/consumptive/consumptive-modification/consumptive-modification.component').then(
            (m) => m.ConsumptiveModificationComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'consumptive-modification/update/:updateConsumptiveModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
          eventType: 'consumptive',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/exhibition/consumptive/consumptive-modification/consumptive-modification.component').then(
            (m) => m.ConsumptiveModificationComponent
          ),
        resolve: {
          list: ConsumptiveResolver,
        },
      },
    ],
  },

  {
    path: 'consumptive-modification-preview/:requestNumber',
    resolve: { list: ConsumptiveModificationResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/consumptive-modification/consumptive-modification-preview/consumptive-modification-preview.component').then(
        (m) => m.ConsumptiveModificationPreviewComponent
      ),
  },

  //#endregion

  {
    path: 'event-details',
    resolve: { list: InformativeResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/steps/event-details/event-details.component').then(
        (m) => m.EventDetailsComponent
      ),
  },
  {
    path: 'event-attendance',
    resolve: { list: InformativeResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/steps/event-attendance/event-attendance.component').then(
        (m) => m.EventAttendanceComponent
      ),
  },
  {
    path: 'event-date',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/steps/event-date/event-date.component').then(
        (m) => m.EventDateComponent
      ),
  },
  {
    path: 'event-owner-details',

    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/steps/event-owner-details/event-owner-details.component').then(
        (m) => m.EventOwnerDetailsComponent
      ),
  },
  {
    path: 'event-place-details',
    resolve: { list: InformativeResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/steps/event-place-details/event-place-details.component').then(
        (m) => m.EventPlaceDetailsComponent
      ),
  },
  {
    path: 'order-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/steps/order-summary/order-summary.component').then(
        (m) => m.OrderSummaryComponent
      ),
  },
  {
    path: 'informative',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/informative.component').then(
        (m) => m.InformativeComponent
      ),
  },
  //#endregion
  //#region Conference
  {
    path: 'conference',
    resolve: {
      list: conferenceResolver,
    },
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          i18n: ['workshop', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/conference/conference.component').then(
            (m) => m.ConferenceComponent
          ),
      },
    ],
  },
  {
    path: 'conference/:conferenceId',
    resolve: {
      list: conferenceResolver,
    },
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/conference/conference.component').then(
            (m) => m.ConferenceComponent
          ),
      },
    ],
  },
  {
    path: 'conference/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/conference/conference.component').then(
            (m) => m.ConferenceComponent
          ),
        resolve: {
          list: conferenceResolver,
        },
      },
    ],
  },
  {
    path: 'conference/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/summit/conference/conference.component').then(
            (m) => m.ConferenceComponent
          ),
        resolve: {
          list: conferenceResolver,
        },
      },
    ],
  },
  {
    path: 'conference-details/:requestNumber',
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      eventType: 'conference',
      i18n: ['file-upload', 'shared/manager', 'workshop'],
    },
    canActivate: [I18nGuard],
    resolve: {
      data: ConferenceDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/summit/conference/conference-preview/conference-details/conference-details.component').then(
        (m) => m.ConferenceDetailsComponent
      ),
  },
  {
    path: 'conference-modification',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/conference/conference-modification/conference-modification.component').then(
            (m) => m.ConferenceModificationComponent
          ),
        resolve: {
          list: ConferenceModificationResolver,
        },
      },
    ],
  },
  {
    path: 'conference-modification/:conferenceId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/conference/conference-modification/conference-modification.component').then(
            (m) => m.ConferenceModificationComponent
          ),
        resolve: {
          list: conferenceResolver,
        },
      },
    ],
  },
  // update modification
  {
    path: 'conference-modification/update/:updateConferenceModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          eventType: 'conference',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/conference/conference-modification/conference-modification.component').then(
            (m) => m.ConferenceModificationComponent
          ),
        resolve: {
          list: conferenceResolver,
        },
      },
    ],
  },

  {
    path: 'conference-modification-preview/:updateConferenceModificationRequestNumber',
    resolve: { list: ConferenceModificationResolver },
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      eventType: 'conference',
      i18n: ['file-upload', 'shared/manager', 'workshop'],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/summit/conference/conference-modification/conference-modification-preview/conference-modification-preview.component').then(
        (m) => m.ConferenceModificationPreviewComponent
      ),
  },
  // #endregion
  {
    path: 'commercial-attatchment',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-attatchment/commercial-attatchment.component').then(
        (m) => m.CommercialAttatchmentComponent
      ),
  },
  {
    path: 'commercial-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-attendance/commercial-attendance.component').then(
        (m) => m.CommercialAttendanceComponent
      ),
  },
  {
    path: 'commercial-date',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-date/commercial-date.component').then(
        (m) => m.CommercialDateComponent
      ),
  },
  {
    path: 'commercial-details/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      data: commercialDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-preview/commercial-details/commercial-details.component').then(
        (m) => m.CommercialDetailsComponent
      ),
  },
  {
    path: 'commercial-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-owner/commercial-owner.component').then(
        (m) => m.CommercialOwnerComponent
      ),
  },
  {
    path: 'commercial-placement',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-placement/commercial-placement.component').then(
        (m) => m.CommercialPlacementComponent
      ),
  },
  {
    path: 'commercial-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-summary/commercial-summary.component').then(
        (m) => m.CommercialSummaryComponent
      ),
  },
  {
    path: 'commercial-type-and-address',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-type-and-address/commercial-type-and-address.component').then(
        (m) => m.CommercialTypeAndAddressComponent
      ),
  },
  {
    path: 'commercial-cancellation/:requestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-cancellation/setting/commercial-cancelletion.component').then(
        (m) => m.CommercialCancelletionComponent
      ),
    resolve: {
      commercialDetails: commercialDetailsResolver,
    },
  },
  {
    path: 'commercial-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-cancellation/setting/commercial-cancelletion.component').then(
        (m) => m.CommercialCancelletionComponent
      ),
    resolve: {
      commercialDetails: commercialDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },

  {
    path: 'accompanying-commercial-cancellation/:requestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-commercial/accompanying-commercial-cancellation/setting/accompanying-commercial-cancelletion.component').then(
        (m) => m.AccompanyingCommercialCancelletionComponent
      ),
    resolve: {
      accompanyingCommercialDetails: AccompanyingCommercialDetailsResolver,
    },
  },
  {
    path: 'accompanying-commercial-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-commercial/accompanying-commercial-cancellation/setting/accompanying-commercial-cancelletion.component').then(
        (m) => m.AccompanyingCommercialCancelletionComponent
      ),
    resolve: {
      accompanyingCommercialDetails: AccompanyingCommercialDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },
  {
    path: 'accompanying-consumptive-cancellation/:requestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-cancellation/setting/accompanying-consumptive-cancelletion.component').then(
        (m) => m.AccompanyingConsumptiveCancelletionComponent
      ),
    resolve: {
      accompanyingCommercialDetails: AccompanyingConsumptiveDetailsResolver,
    },
  },
  {
    path: 'accompanying-consumptive-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-cancellation/setting/accompanying-consumptive-cancelletion.component').then(
        (m) => m.AccompanyingConsumptiveCancelletionComponent
      ),
    resolve: {
      accompanyingCommercialDetails: AccompanyingConsumptiveDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },
  // {
  //   path: 'conference-cancellation/:requestNumber/create',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import(
  //       '@features/pages/summit/conference/conference-cancellation/setting/conference-cancelletion.component'
  //     ).then((m) => m.ConferenceCancelletionComponent),
  //   resolve: {
  //     commercialDetails: commercialDetailsResolver,
  //   },
  // },
  {
    path: 'conference-cancellation/:requestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/conference/conference-cancellation/setting/conference-cancelletion.component').then(
        (m) => m.ConferenceCancelletionComponent
      ),
    resolve: {
      conferenceDetails: conferenceDetailsResolver,
    },
  },
  {
    path: 'conference-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/conference/conference-cancellation/setting/conference-cancelletion.component').then(
        (m) => m.ConferenceCancelletionComponent
      ),
    resolve: {
      conferenceDetails: conferenceDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },
  {
    path: 'consumptive-cancellation/:requestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/consumptive-cancellation/setting/consumptive-cancelletion.component').then(
        (m) => m.ConsumptiveCancelletionComponent
      ),
    resolve: {
      consumptiveDetails: consumptiveDetailsResolver,
    },
  },

  {
    path: 'consumptive-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/consumptive-cancellation/setting/consumptive-cancelletion.component').then(
        (m) => m.ConsumptiveCancelletionComponent
      ),
    resolve: {
      consumptiveDetails: consumptiveDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },

  //#region Meeting

  //#region WORKSHOP
  {
    path: 'workshop',
    redirectTo: '/workshop-v1/step/1',
    pathMatch: 'full',
  },
  {
    path: 'workshop/step/:stepNumber',
    redirectTo: '/workshop-v1/step/:stepNumber',
    pathMatch: 'full',
  },
  {
    path: 'workshop/:workshopId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../features/pages/meting/workshop/workshop.component').then(
            (m) => m.WorkshopComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  // {
  //   path: 'seminar/draft/:requestNumber',
  //   children: [
  //     {
  //       path: '',
  //       redirectTo: 'step/1',
  //       pathMatch: 'full',
  //     },
  //     {
  //       path: 'step/:stepNumber',
  //       data: {
  //         roles: [ROLES_ENUM.APPLICANT],
  //         i18n: ['file-upload', 'shared/manager', 'workshop'],
  //       },
  //       canActivate: [I18nGuard],
  //       loadComponent: () =>
  //         import('../../features/pages/summit/seminar/seminar.component').then(
  //           (m) => m.SeminarComponent
  //         ),
  //       resolve: {
  //         list: SeminarResolver,
  //       },
  //     },
  //   ],
  // },
  // {
  //   path: 'seminar/copy/:requestNumberCopy',
  //   children: [
  //     {
  //       path: '',
  //       redirectTo: 'step/1',
  //       pathMatch: 'full',
  //     },
  //     {
  //       path: 'step/:stepNumber',
  //       data: {
  //         roles: [ROLES_ENUM.APPLICANT],
  //         i18n: ['file-upload', 'shared/manager', 'workshop'],
  //       },
  //       canActivate: [I18nGuard],
  //       loadComponent: () =>
  //         import('../../features/pages/summit/seminar/seminar.component').then(
  //           (m) => m.SeminarComponent
  //         ),
  //       resolve: {
  //         list: SeminarResolver,
  //       },
  //     },
  //   ],
  // },
  {
    path: 'seminar-details/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      data: SeminarDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/summit/seminar/seminar-preview/seminar-details/seminar-details.component').then(
        (m) => m.SeminarDetailsComponent
      ),
  },
  {
    path: 'seminar-modification-preview/:requestNumber',
    resolve: { data: SeminarModificationResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/seminar/seminar-modification/seminar-modification-preview/seminar-modification-preview.component').then(
        (m) => m.SeminarModificationPreviewComponent
      ),
  },

  //#endregion

  //#endregion
  {
    path: 'attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/attendance/attendance.component').then(
        (m) => m.AttendanceComponent
      ),
  },
  {
    path: 'category-and-title',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/category-and-title/category-and-title.component').then(
        (m) => m.CategoryAndTitleComponent
      ),
  },
  {
    path: 'event-attachments',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/event-attachments/event-attachments.component').then(
        (m) => m.EventAttachmentsComponent
      ),
  },
  {
    path: 'event-days',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/event-days/event-days.component').then(
        (m) => m.EventDaysComponent
      ),
  },
  {
    path: 'exhibition-participants',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/exhibition-participants/exhibition-participants.component').then(
        (m) => m.ExhibitionParticipantsComponent
      ),
  },
  {
    path: 'host-venue',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/host-venue/host-venue.component').then(
        (m) => m.HostVenueComponent
      ),
  },
  {
    path: 'owner-and-staff',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/owner-and-staff/owner-and-staff.component').then(
        (m) => m.OwnerAndStaffComponent
      ),
  },
  {
    path: 'request-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-new/request-summary/request-summary.component').then(
        (m) => m.RequestSummaryComponent
      ),
  },
  {
    path: 'commercial-request-details',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-request-details/commercial-request-details.component').then(
        (m) => m.CommercialRequestDetailsComponent
      ),
  },
  {
    path: 'cancel-request-details',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component').then(
        (m) => m.CancelRequestDataComponent
      ),
  },
  {
    path: 'cancel-request-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component').then(
        (m) => m.CancelRequestSummaryComponent
      ),
  },
  {
    path: 'cancel-request-details/:id',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/cancel-service/cancel-request-details/cancel-request-details.component').then(
        (m) => m.CancelRequestDetailsComponent
      ),
  },
  {
    path: 'edit-data-request',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/edit-service/edit-data-request/edit-data-request.component').then(
        (m) => m.EditDataRequestComponent
      ),
  },
  {
    path: 'edi@features/pages/exhibition/consumptive/steps/consumptive-date/consumptive-date.component',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/edit-service/edit-data-reason/edit-data-reason.component').then(
        (m) => m.EditDataReasonComponent
      ),
  },
  {
    path: 'edi@features/pages/exhibition/consumptive/steps/consumptive-owner/consumptive-owner.component',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/edit-service/edit-data-summary/edit-data-summary.component').then(
        (m) => m.EditDataSummaryComponent
      ),
  },
  {
    path: 'consumptive-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-attendance/consumptive-attendance.component').then(
        (m) => m.ConsumptiveAttendanceComponent
      ),
  },
  {
    path: 'con@features/pages/exhibition/consumptive/steps/consumptive-category-and-title/consumptive-category-and-title.component    ',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-date/consumptive-date.component').then(
        (m) => m.ConsumptiveDateComponent
      ),
  },
  {
    path: 'con@features/pages/exhibition/consumptive/steps/consumptive-event-attachments/consumptive-event-attachments.component    ',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-owner/consumptive-owner.component').then(
        (m) => m.ConsumptiveOwnerComponent
      ),
  },
  {
    path: 'consumptive-placement',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-placement/consumptive-placement.component').then(
        (m) => m.ConsumptivePlacementComponent
      ),
  },
  {
    path: 'consumptive-category-and-title',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-category-and-title/consumptive-category-and-title.component').then(
        (m) => m.ConsumptiveCategoryAndTitleComponent
      ),
  },
  {
    path: 'consumptive-event-attachments',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-event-attachments/consumptive-event-attachments.component').then(
        (m) => m.ConsumptiveEventAttachmentsComponent
      ),
  },
  {
    path: 'consumptive-exhibition-participants',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-participants/consumptive-participants.component').then(
        (m) => m.ConsumptiveExhibitionParticipantsComponent
      ),
  },
  {
    path: 'consumptive-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/steps/consumptive-summary/consumptive-summary.component').then(
        (m) => m.ConsumptiveSummaryComponent
      ),
  },
  {
    path: 'my-orders',
    resolve: { list: ApplicationInboxResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard, validLinkedAccountGuard],
    loadComponent: () =>
      import('@features/pages/orders/my-orders-container/my-orders-container.component').then(
        (m) => m.MyOrdersContainerComponent
      ),
  },
  {
    path: 'commercial-forum-type-and-address',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-type-and-address/commercial-forum-type-and-address.component').then(
        (m) => m.CommercialForumTypeAndAddressComponent
      ),
  },
  {
    path: 'commercial-forum-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-attendance/commercial-forum-attendance.component').then(
        (m) => m.CommercialForumAttendanceComponent
      ),
  },
  {
    path: 'commercial-forum-date',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-date/commercial-forum-date.component').then(
        (m) => m.CommercialForumDateComponent
      ),
  },
  {
    path: 'commercial-forum-host-location',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-host-location/commercial-forum-host-location.component').then(
        (m) => m.CommercialForumHostLocationComponent
      ),
  },
  {
    path: 'commercial-forum-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-owner/commercial-forum-owner.component').then(
        (m) => m.CommercialForumOwnerComponent
      ),
  },
  {
    path: 'commercial-forum-participants-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-participants-data/commercial-forum-participants-data.component').then(
        (m) => m.CommercialForumParticipantsDataComponent
      ),
  },
  {
    path: 'commercial-forum-speakers-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-speakers-data/commercial-forum-speakers-data.component').then(
        (m) => m.CommercialForumSpeakersDataComponent
      ),
  },
  {
    path: 'commercial-forum-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-summary/commercial-forum-summary.component').then(
        (m) => m.CommercialForumSummaryComponent
      ),
  },
  {
    path: 'commercial-forum-attatchment',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-attatchment/commercial-forum-attatchment.component').then(
        (m) => m.CommercialForumAttatchmentComponent
      ),
  },
  {
    path: 'consumptive-forum-attachment',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-attachment/consumptive-fattachment.component').then(
        (m) => m.ConsumptiveAttachmentComponent
      ),
  },
  {
    path: 'consumptive-forum-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-attendance/consumptive-forum-attendance.component').then(
        (m) => m.ConsumptiveForumAttendanceComponent
      ),
  },
  {
    path: 'consumptive-forum-event-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-event-data/consumptive-forum-event-data.component').then(
        (m) => m.ConsumptiveForumEventDataComponent
      ),
  },
  {
    path: 'consumptive-forum-exhibitors-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-exhibitors-data/consumptive-forum-exhibitors-data.component').then(
        (m) => m.ConsumptiveForumExhibitorsDataComponent
      ),
  },
  {
    path: 'consumptive-forum-host-location',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-host-location/consumptive-forum-host-location.component').then(
        (m) => m.ConsumptiveForumHostLocationComponent
      ),
  },
  {
    path: 'consumptive-forum-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-owner/consumptive-forum-owner.component').then(
        (m) => m.ConsumptiveForumOwnerComponent
      ),
  },
  {
    path: 'consumptive-forum-speakers-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-speakers-data/consumptive-forum-speakers-data.component').then(
        (m) => m.ConsumptiveForumSpeakersDataComponent
      ),
  },
  {
    path: 'consumptive-forum-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-summary/consumptive-forum-summary.component').then(
        (m) => m.ConsumptiveForumSummaryComponent
      ),
  },
  {
    path: 'consumptive-forum-type-and-address',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-forum-type-and-address/consumptive-forum-type-and-address.component').then(
        (m) => m.ConsumptiveForumTypeAndAddressComponent
      ),
  },
  {
    path: 'internship-preview/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['internship', 'shared/manager', 'file-upload'] },
    canActivate: [I18nGuard],
    resolve: { preview: InternshipPreviewResolver },
    loadComponent: () =>
      import('@features/pages/meeting/internship/training-course-preview/training-course-preview.component').then(
        (m) => m.TrainingCoursePreviewComponent
      ),
  },
  {
    path: 'internship-modification/summary/:requestNumber',
    resolve: { list: internshipModificationSummaryResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['internship'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/internship/internship-modification/internship-modification-preview/internship-modification-preview.component').then(
        (m) => m.InternshipModificationPreviewComponent
      ),
  },
  {
    path: 'workshop-preview/:requestNumber',
    resolve: { preview: workshopPreviewResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/workshop/workshop-preview/workshop-preview.component').then(
        (m) => m.WorkshopPreviewComponent
      ),
  },
  {
    path: 'gathering-preview/:requestNumber',
    resolve: { preview: gatheringPreviewResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['gathering', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/gathering/gathering-preview/gathering-preview.component').then(
        (m) => m.GatheringPreviewComponent
      ),
  },
  {
    path: 'gathering-modification-preview/:requestNumber',
    resolve: {
      list: gatheringModificationSummaryResolver,
    },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['gathering', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/gathering/gathering-modification/modification-preview/modification-preview.component').then(
        (m) => m.ModificationPreviewComponent
      ),
  },
  {
    path: 'modification-preview/:requestNumber',
    resolve: {
      list: workshopModificationSummaryResolver,
    },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/workshop/workshop-modification/modification-preview/modification-preview.component').then(
        (m) => m.ModificationPreviewComponent
      ),
  },

  {
    path: 'cancel-request/preview/:serviceId/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: { data: applicantCancellationResolver },
    loadComponent: () =>
      import('@/features/pages/meeting/workshop/workshop-cancel/workshop-cancellation-preview/workshop-cancellation-preview/cancellation-preview.component').then(
        (m) => m.CancellationPreviewComponent
      ),
  },

  {
    path: 'training-course-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/internship/training-course-preview/training-course-preview.component').then(
        (m) => m.TrainingCoursePreviewComponent
      ),
  },
  //Previewwwwwwwww Of Applicant Informative
  {
    //path: 'informative-preview/:informativeId',
    path: 'informative-preview/:informativeRequestNumber',
    resolve: {
      list: informativeModificationResolver,
    },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/informative/informative-preview/informative-decision/informative-decision.component').then(
        (m) => m.InformativeDecisionComponent
      ),
  },

  {
    path: 'introductory-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/introductory/introductory-preview/introductory-preview.component').then(
        (m) => m.IntroductoryDetailsComponent
      ),
  },
  {
    path: 'consumptive-details/:requestNumber',
    resolve: { data: consumptiveDetailsResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/consumptive/consumptive-preview/consumptive-preview.component').then(
        (m) => m.ConsumptivePreviewComponent
      ),
  },
  // Start conference
  {
    path: 'commercial-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/steps/commercial-preview/commercial-preview.component').then(
        (m) => m.CommercialPreviewComponent
      ),
  },
  {
    path: 'conference-forum-attachment',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-attachment/conference-forum-attachment.component').then(
        (m) => m.ConferenceForumAttachmentComponent
      ),
  },
  {
    path: 'conference-forum-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-attendance/conference-forum-attendance.component').then(
        (m) => m.ConferenceForumAttendanceComponent
      ),
  },
  {
    path: 'conference-forum-event-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-event-data/conference-forum-event-data.component').then(
        (m) => m.ConferenceForumEventDataComponent
      ),
  },
  {
    path: 'conference-forum-exhibitors-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-exhibitors-data/conference-forum-exhibitors-data.component').then(
        (m) => m.ConferenceForumExhibitorsDataComponent
      ),
  },
  {
    path: 'conference-forum-host-location',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-host-location/conference-forum-host-location.component').then(
        (m) => m.ConferenceForumHostLocationComponent
      ),
  },
  {
    path: 'conference-forum-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-owner/conference-forum-owner.component').then(
        (m) => m.ConferenceForumOwnerComponent
      ),
  },
  {
    path: 'conference-forum-speakers-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-speakers-data/conference-forum-speakers-data.component').then(
        (m) => m.ConferenceForumSpeakersDataComponent
      ),
  },
  {
    path: 'conference-forum-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-summary/conference-forum-summary.component').then(
        (m) => m.ConferenceForumSummaryComponent
      ),
  },
  {
    path: 'conference-forum-type-and-address',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-type-and-address/conference-forum-type-and-address.component').then(
        (m) => m.ConferenceForumTypeAndAddressComponent
      ),
  },
  // Start Forum
  // {
  //   path: 'forum-attachment',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-attachment/forum-attachment.component').then(
  //       (m) => m.ForumAttachmentComponent
  //     ),
  // },
  // {
  //   path: 'forum-attendance',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-attendance/forum-attendance.component').then(
  //       (m) => m.ForumAttendanceComponent
  //     ),
  // },
  // {
  //   path: 'forum-event-data',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-event-data/forum-event-data.component').then(
  //       (m) => m.ForumEventDataComponent
  //     ),
  // },
  // {
  //   path: 'forum-exhibitors-data',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import(
  //       '@features/pages/forum/forum/forum-exhibitors-data/forum-exhibitors-data.component'
  //     ).then((m) => m.ForumExhibitorsDataComponent),
  // },
  // {
  //   path: 'forum-host-location',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-host-location/forum-host-location.component').then(
  //       (m) => m.ForumHostLocationComponent
  //     ),
  // },
  // {
  //   path: 'forum-owner',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-owner/forum-owner.component').then(
  //       (m) => m.ForumOwnerComponent
  //     ),
  // },
  // {
  //   path: 'forum-speakers-data',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-speakers-data/forum-speakers-data.component').then(
  //       (m) => m.ForumSpeakersDataComponent
  //     ),
  // },
  // {
  //   path: 'forum-summary',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/pages/forum/forum/forum-summary/forum-summary.component').then(
  //       (m) => m.ForumSummaryComponent
  //     ),
  // },
  // {
  //   path: 'forum-type-and-address',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import(
  //       '@features/pages/forum/forum/forum-type-and-address/forum-type-and-address.component'
  //     ).then((m) => m.ForumTypeAndAddressComponent),
  // },
  // Start seminar forum
  {
    path: 'seminar-forum-attachment',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-attachment/seminar-forum-attachment.component').then(
        (m) => m.SeminarForumAttachmentComponent
      ),
  },
  {
    path: 'seminar-forum-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-attendance/seminar-forum-attendance.component').then(
        (m) => m.SeminarForumAttendanceComponent
      ),
  },
  {
    path: 'seminar-forum-event-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-event-data/seminar-forum-event-data.component').then(
        (m) => m.SeminarForumEventDataComponent
      ),
  },
  {
    path: 'seminar-forum-exhibitors-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-exhibitors-data/seminar-forum-exhibitors-data.component').then(
        (m) => m.SeminarForumExhibitorsDataComponent
      ),
  },
  {
    path: 'seminar-forum-host-location',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-host-location/seminar-forum-host-location.component').then(
        (m) => m.SeminarForumHostLocationComponent
      ),
  },
  {
    path: 'seminar-forum-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-owner/seminar-forum-owner.component').then(
        (m) => m.SeminarForumOwnerComponent
      ),
  },
  {
    path: 'seminar-forum-speakers-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-speakers-data/seminar-forum-speakers-data.component').then(
        (m) => m.SeminarForumSpeakersDataComponent
      ),
  },
  {
    path: 'seminar-forum-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-summary/seminar-forum-summary.component').then(
        (m) => m.SeminarForumSummaryComponent
      ),
  },
  {
    path: 'seminar-forum-type-and-address',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-type-and-address/seminar-forum-type-and-address.component').then(
        (m) => m.SeminarForumTypeAndAddressComponent
      ),
  },
  {
    path: 'non-profit-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/non-profit-exhibition/non-profit-preview/non-profit-preview.component').then(
        (m) => m.NonProfitPreviewComponent
      ),
  },
  {
    path: 'commercial-forum-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/commercial-forum/commercial-forum-preview/commercial-forum-preview.component').then(
        (m) => m.CommercialForumPreviewComponent
      ),
  },
  // Start auction
  {
    path: 'auction-attachements',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-attachements/auction-attachements.component').then(
        (m) => m.AuctionAttachementsComponent
      ),
  },
  {
    path: 'auction-category-and-title',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-category-and-title/auction-category-and-title.component').then(
        (m) => m.AuctionCategoryAndTitleComponent
      ),
  },
  {
    path: 'auction-event-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-event-data/auction-event-data.component').then(
        (m) => m.AuctionEventDataComponent
      ),
  },
  {
    path: 'auction-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-owner/auction-owner.component').then(
        (m) => m.AuctionOwnerComponent
      ),
  },
  {
    path: 'auction-placement',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-placement/auction-placement.component').then(
        (m) => m.AuctionPlacementComponent
      ),
  },
  {
    path: 'auction-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-summary/auction-summary.component').then(
        (m) => m.AuctionSummaryComponent
      ),
  },
  // Start awareness
  {
    path: 'awareness-attachements',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-attachements/awareness-attachements.component').then(
        (m) => m.AwarenessAttachementsComponent
      ),
  },
  {
    path: 'awareness-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-attendance/awareness-attendance.component').then(
        (m) => m.AwarenessAttendanceComponent
      ),
  },
  {
    path: 'awareness-basic-info',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-basic-info/awareness-basic-info.component').then(
        (m) => m.AwarenessBasicInfoComponent
      ),
  },
  {
    path: 'awareness-event-date',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-event-date/awareness-event-date.component').then(
        (m) => m.AwarenessEventDateComponent
      ),
  },
  {
    path: 'awareness-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-owner/awareness-owner.component').then(
        (m) => m.AwarenessOwnerComponent
      ),
  },
  {
    path: 'awareness-placement',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-placement/awareness-placement.component').then(
        (m) => m.AwarenessPlacementComponent
      ),
  },
  {
    path: 'awareness-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-summary/awareness-summary.component').then(
        (m) => m.AwarenessSummaryComponent
      ),
  },
  {
    path: 'consumptive-forum-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/consumptive-fourm/consumptive-fourm-preview/consumptive-fourm-preview.component').then(
        (m) => m.ConsumptiveFourmPreviewComponent
      ),
  },
  {
    path: 'conference-forum-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/conference-forum/conference-forum-preview/conference-forum-preview.component').then(
        (m) => m.ConferenceForumPreviewComponent
      ),
  },
  {
    path: 'forum-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/forum/forum-preview/forum-preview.component').then(
        (m) => m.ForumPreviewComponent
      ),
  },
  {
    path: 'seminar-forum-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/forum/seminar-forum/seminar-forum-preview/seminar-forum-preview.component').then(
        (m) => m.SeminarForumPreviewComponent
      ),
  },
  {
    path: 'awareness-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/awareness/awareness-preview/awareness-preview.component').then(
        (m) => m.AwarenessPreviewComponent
      ),
  },
  {
    path: 'auction-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/auction/auction-preview/auction-preview.component').then(
        (m) => m.AuctionPreviewComponent
      ),
  },
  {
    path: 'jop-fair-preview',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/jop-fair/jop-fair-preview/jop-fair-preview.component').then(
        (m) => m.JopFairPreviewComponent
      ),
  },
  // Start Job
  {
    path: 'job-attachements',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-attachements/job-attachements.component').then(
        (m) => m.JobAttachementsComponent
      ),
  },
  {
    path: 'job-attendance',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-attendance/job-attendance.component').then(
        (m) => m.JobAttendanceComponent
      ),
  },
  {
    path: 'job-basic-info',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-basic-info/job-basic-info.component').then(
        (m) => m.JobBasicInfoComponent
      ),
  },
  {
    path: 'job-event-date',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-event-date/job-event-date.component').then(
        (m) => m.JobEventDateComponent
      ),
  },
  {
    path: 'job-event-owner',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-event-owner/job-event-owner.component').then(
        (m) => m.JobEventOwnerComponent
      ),
  },
  {
    path: 'job-placement',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-placement/job-placement.component').then(
        (m) => m.JobPlacementComponent
      ),
  },
  {
    path: 'job-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/job-fair/job-summary/job-summary.component').then(
        (m) => m.JobSummaryComponent
      ),
  },
  {
    path: 'notifications',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/common/notifications/notifications.component').then(
        (m) => m.NotificationsComponent
      ),
  },
  // {
  //   path: 'companies-profile',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/user/companies-profile/companies-profile.component').then(
  //       (m) => m.CompaniesProfileComponent
  //     ),
  // },
  // {
  //   path: 'hosting-venues-profile',
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import('@features/user/hosting-venues-profile/hosting-venues-profile.component').then(
  //       (m) => m.HostingVenuesProfileComponent
  //     ),
  // },
  {
    path: 'speaker-profile',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/user/speaker-profile/speaker-profile.component').then(
        (m) => m.SpeakerProfileComponent
      ),
  },
  {
    path: 'commercial-modification/edit-reason',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-modification/steps/edit-reason/edit-reason.component').then(
        (m) => m.EditReasonComponent
      ),
  },
  {
    path: 'commercial-modification/edit-request-data',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-modification/steps/edit-request-data/edit-request-data.component').then(
        (m) => m.EditRequestDataComponent
      ),
  },
  {
    path: 'commercial-modification/request-summary',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/exhibition/commercial/commercial-modification/steps/request-summary/request-summary.component').then(
        (m) => m.RequestSummaryComponent
      ),
  },
  {
    path: 'license-verified-with-date',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/license/license-verified-with-date/license-verified-with-date.component').then(
        (m) => m.LicenseVerifiedWithDateComponent
      ),
  },

];
// #endregion
