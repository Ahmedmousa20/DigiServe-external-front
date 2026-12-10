import { Routes } from '@angular/router';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { ROUTE_NAME_ENUM } from '@core/enums/route-name-enum';
import { I18nGuard } from '@core/guards/i18n.guard';
import { SeminarDetailsResolver } from '@core/resolvers/summit/seminar/seminar-details.resolver';
import { SeminarModificationResolver } from '@core/resolvers/summit/seminar/seminar-modification.resolver';
import { SeminarResolver } from '@core/resolvers/summit/seminar/seminar.resolver';
import { VisaDetailsResolver } from '@core/resolvers/visa/visa-details.resolver';
import { VisaResolver } from '@core/resolvers/visa/visa-resolver';
import { CancellationGetPagedResolver } from '@core/resolvers/workshopModification/workshopModification.resolver';
// i will add custom route to every service after finish integration
export const visaRoutes: Routes = [
  //#region genral route  create visa
  {
    path: 'visa/:fkServiceId/:visaId',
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
          // eventType: ROUTE_NAME_ENUM.CONFERENCE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  {
    path: 'visa/:fkServiceId/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.CONFERENCE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion
  //#region SEMINAR

  {
    path: 'visa',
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
          eventType: 'visa',
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        // resolve: {
        //   list: VisaResolver,
        // },
      },
    ],
  },

  //#region conference create visa
  {
    path: 'conference/visa/:visaId',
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
          eventType: ROUTE_NAME_ENUM.CONFERENCE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  {
    path: 'conference/visa/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.CONFERENCE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion
  //#region seminar create visa
  {
    path: 'seminar/visa/:visaId',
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
          eventType: ROUTE_NAME_ENUM.SEMINAR,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },

  {
    path: 'seminar/visa/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.SEMINAR,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion

  //#region accompanying-commercial create visa
  {
    path: 'accompanying-commercial/visa/:visaId',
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
          eventType: ROUTE_NAME_ENUM.ACCOMPANYING_COMMERCIAL,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },

  {
    path: 'accompanying-commercial/visa/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.ACCOMPANYING_COMMERCIAL,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion

  //#region accompanying-consumptive create visa
  {
    path: 'accompanying-consumptive/visa/:visaId',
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
          eventType: ROUTE_NAME_ENUM.ACCOMPANYING_CONSUMPTIVE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },

  {
    path: 'accompanying-consumptive/visa/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.ACCOMPANYING_CONSUMPTIVE,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion

  //#region forum create visa
  {
    path: 'forum/visa/:visaId',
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
          eventType: ROUTE_NAME_ENUM.FORUM,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },

  {
    path: 'forum/visa/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.FORUM,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion

  //#region commercial create visa
  {
    path: 'commercial/visa/:visaId',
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
          eventType: ROUTE_NAME_ENUM.COMMERCIAL,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },

  {
    path: 'commercial/visa/update/:updateVisaId',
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
          eventType: ROUTE_NAME_ENUM.COMMERCIAL,
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/visa/visa.component').then((m) => m.VisaComponent),
        resolve: {
          list: VisaResolver,
        },
      },
    ],
  },
  //#endregion

  //#region VISA DETAILS
  {
    path: 'visa-details/:serviceId/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      data: VisaDetailsResolver,
    },
    loadComponent: () =>
      import('@features/pages/visa/visa-preview/visa-details/visa-details.component').then(
        (m) => m.VisaDetailsComponent
      ),
  },
  //#endregion
];
