import { Routes } from '@angular/router';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { I18nGuard } from '@core/guards/i18n.guard';
import { SeminarDetailsResolver } from '@core/resolvers/summit/seminar/seminar-details.resolver';
import { SeminarModificationResolver } from '@core/resolvers/summit/seminar/seminar-modification.resolver';
import { SeminarResolver } from '@core/resolvers/summit/seminar/seminar.resolver';
import { CancellationGetPagedResolver } from '@core/resolvers/workshopModification/workshopModification.resolver';

export const seminarRoutes: Routes = [
  //#region SEMINAR

  {
    path: 'seminar',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        // data: { roles: [ROLES_ENUM.APPLICANT] },
        data: {
          i18n: ['workshop', 'file-upload', 'shared/manager'],
          eventType: 'seminar',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/seminar/seminar.component').then(
            (m) => m.SeminarComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },
  {
    path: 'seminar/:seminarId',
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
          eventType: 'seminar',
          mode : MODE_OF_ROUTES_ENUM.UPDATE,
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/seminar/seminar.component').then(
            (m) => m.SeminarComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },
  {
    path: 'seminar/draft/:requestNumber',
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
          eventType: 'seminar',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/seminar/seminar.component').then(
            (m) => m.SeminarComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },
  {
    path: 'seminar/copy/:requestNumberCopy',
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
          eventType: 'seminar',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/seminar/seminar.component').then(
            (m) => m.SeminarComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },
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

  {
    path: 'seminar-modification',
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
          eventType: 'seminar',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/seminar/seminar-modification/seminar-modification.component').then(
            (m) => m.SeminarModificationComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },
  {
    path: 'seminar-modification/:seminarId',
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
          eventType: 'seminar',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/seminar/seminar-modification/seminar-modification.component').then(
            (m) => m.SeminarModificationComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },
  {
    path: 'seminar-modification/update/:updateSeminarModificationRequestNumber',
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
          eventType: 'seminar',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/seminar/seminar-modification/seminar-modification.component').then(
            (m) => m.SeminarModificationComponent
          ),
        resolve: {
          list: SeminarResolver,
        },
      },
    ],
  },

  {
    path: 'seminar-cancellation/:requestNumber/create',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/seminar/seminar-cancellation/setting/seminar-cancelletion.component').then(
        (m) => m.SeminarCancelletionComponent
      ),
    resolve: {
      seminarDetails: SeminarDetailsResolver,
    },
  },
  {
    path: 'seminar-cancellation/:requestNumber/update/:CancellationrequestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/seminar/seminar-cancellation/setting/seminar-cancelletion.component').then(
        (m) => m.SeminarCancelletionComponent
      ),
    resolve: {
      seminarDetails: SeminarDetailsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
  },
  //#endregion
];
