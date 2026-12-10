import { Routes } from '@angular/router';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { I18nGuard } from '@core/guards/i18n.guard';
import { AccompanyingConsumptiveDetailsResolver } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive-details.resolver';
import { AccompanyingConsumptiveModificationResolver } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive-modification.resolver';
import { AccompanyingConsumptiveResolver } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive.resolver';

//#region ACCOMPYING CONSUMPTIVE
export const accompanyingConsumptiveRoutes: Routes = [
  {
    path: 'accompanying-consumptive',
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
          eventType: 'accompanyingConsumptive',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-consumptive/accompanying-consumptive.component').then(
            (m) => m.AccompanyingConsumptiveComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-consumptive/:accompanyingConsumptiveId',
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
         eventType: 'accompanyingConsumptive',
          mode : MODE_OF_ROUTES_ENUM.UPDATE,

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-consumptive/accompanying-consumptive.component').then(
            (m) => m.AccompanyingConsumptiveComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-consumptive/draft/:requestNumber',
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
                    eventType: 'accompanyingConsumptive',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-consumptive/accompanying-consumptive.component').then(
            (m) => m.AccompanyingConsumptiveComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-consumptive/copy/:requestNumberCopy',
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
                    eventType: 'accompanyingConsumptive',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-consumptive/accompanying-consumptive.component').then(
            (m) => m.AccompanyingConsumptiveComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-consumptive-details/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      data: AccompanyingConsumptiveDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-preview/accompanying-consumptive-details/accompanying-consumptive-details.component').then(
        (m) => m.AccompanyingConsumptiveDetailsComponent
      ),
  },
  {
    path: 'accompanying-consumptive-modification-preview/:requestNumber',
    resolve: { data: AccompanyingConsumptiveModificationResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-modification/accompanying-consumptive-modification-preview/accompanying-consumptive-modification-preview.component').then(
        (m) => m.AccompanyingConsumptiveModificationPreviewComponent
      ),
  },

  {
    path: 'accompanying-consumptive-modification',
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
                    eventType: 'accompanyingConsumptive',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-modification/accompanying-consumptive-modification.component').then(
            (m) => m.AccompanyingConsumptiveModificationComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-consumptive-modification/:accompanyingConsumptiveId',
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
                    eventType: 'accompanyingConsumptive',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-modification/accompanying-consumptive-modification.component').then(
            (m) => m.AccompanyingConsumptiveModificationComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-consumptive-modification/update/:updateAccompanyingConsumptiveModificationRequestNumber',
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
                    eventType: 'accompanyingConsumptive',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/accompanying-consumptive/accompanying-consumptive-modification/accompanying-consumptive-modification.component').then(
            (m) => m.AccompanyingConsumptiveModificationComponent
          ),
        resolve: {
          list: AccompanyingConsumptiveResolver,
        },
      },
    ],
  },

  // {
  //   path: 'consumptive-modification-preview/:requestNumber',
  //   resolve: { list: ConsumptiveModificationResolver },
  //   data: { roles: [ROLES_ENUM.APPLICANT] },
  //   loadComponent: () =>
  //     import(
  //       '@features/pages/exhibition/consumptive/consumptive-modification/consumptive-modification-preview/consumptive-modification-preview.component'
  //     ).then((m) => m.ConsumptiveModificationPreviewComponent),
  // },

  //#endregion
];
