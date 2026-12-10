import { Routes } from '@angular/router';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { I18nGuard } from '@core/guards/i18n.guard';
import { AccompanyingCommercialDetailsResolver } from '@core/resolvers/summit/accompanying-commercial/accompanying-commercial-details.resolver';
import { AccompanyingCommercialModificationResolver } from '@core/resolvers/summit/accompanying-commercial/accompanying-commercial-modification.resolver';
import { AccompanyingCommercialResolver } from '@core/resolvers/summit/accompanying-commercial/accompanying-commercial.resolver';

export const accompanyingCommercialRoutes: Routes = [
  //#region accompanying commercial
  {
    path: 'accompanying-commercial',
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
          eventType: 'accompanyingCommercial',
          i18n: ['workshop', 'file-upload', 'shared/manager'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-commercial/accompanying-commercial.component').then(
            (m) => m.AccompanyingCommercialComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-commercial/:accompanyingCommercialId',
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
          eventType: 'accompanyingCommercial',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-commercial/accompanying-commercial.component').then(
            (m) => m.AccompanyingCommercialComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-commercial/draft/:requestNumber',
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
          eventType: 'accompanyingCommercial',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-commercial/accompanying-commercial.component').then(
            (m) => m.AccompanyingCommercialComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-commercial/copy/:requestNumberCopy',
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
          eventType: 'accompanyingCommercial',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('../../../features/pages/summit/accompanying-commercial/accompanying-commercial.component').then(
            (m) => m.AccompanyingCommercialComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-commercial-details/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      data: AccompanyingCommercialDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-commercial/accompanying-commercial-preview/accompanying-commercial-details/accompanying-commercial-details.component').then(
        (m) => m.AccompanyingCommercialDetailsComponent
      ),
  },
  {
    path: 'accompanying-commercial-modification-preview/:requestNumber',
    resolve: { data: AccompanyingCommercialModificationResolver },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/summit/accompanying-commercial/accompanying-commercial-modification/accompanying-commercial-modification-preview/accompanying-commercial-modification-preview.component').then(
        (m) => m.AccompanyingCommercialModificationPreviewComponent
      ),
  },
  {
    path: 'accompanying-commercial-modification',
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
          eventType: 'accompanyingCommercial',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/accompanying-commercial/accompanying-commercial-modification/accompanying-commercial-modification.component').then(
            (m) => m.AccompanyingCommercialModificationComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-commercial-modification/:accompanyingCommercialId',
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
          eventType: 'accompanyingCommercial',

          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/accompanying-commercial/accompanying-commercial-modification/accompanying-commercial-modification.component').then(
            (m) => m.AccompanyingCommercialModificationComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
        },
      },
    ],
  },
  {
    path: 'accompanying-commercial-modification/update/:updateAccompanyingCommercialModificationRequestNumber',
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
          eventType: 'accompanyingCommercial',
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/summit/accompanying-commercial/accompanying-commercial-modification/accompanying-commercial-modification.component').then(
            (m) => m.AccompanyingCommercialModificationComponent
          ),
        resolve: {
          list: AccompanyingCommercialResolver,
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
