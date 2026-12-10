import { Routes } from '@angular/router';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { I18nGuard } from '@core/guards/i18n.guard';
import { ConferenceDetailsResolver } from '@core/resolvers/summit/conference/conference-details.resolver';
import { ConferenceModificationResolver } from '@core/resolvers/summit/conference/conference-modification.resolver';
import { conferenceResolver } from '@core/resolvers/summit/conference/conference.resolver';

export const conferenceRoutes: Routes = [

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
          i18n: ['workshop', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/conference/conference.component').then(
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
           mode : MODE_OF_ROUTES_ENUM.UPDATE,
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/conference/conference.component').then(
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
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/conference/conference.component').then(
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
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/conference/conference.component').then(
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
      i18n: ['file-upload', 'shared/manager', 'workshop'],
    },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/summit/conference/conference-modification/conference-modification-preview/conference-modification-preview.component').then(
        (m) => m.ConferenceModificationPreviewComponent
      ),
  },
  // #endregion
]
