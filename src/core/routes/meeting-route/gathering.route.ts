import { Routes } from '@angular/router';
import { I18nGuard } from '@core/guards/i18n.guard';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { GatheringResolver } from '@core/resolvers/meeting/gathering/gathering.resolver';
import { gatheringPreviewResolver } from '@core/resolvers/gathering/workshop/preview.resolver';
import { gatheringModificationSummaryResolver } from '@core/resolvers/gathering/gathering-modification-summary.resolver';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';

export const gatheringRoutes: Routes = [
  {
    path: 'gathering-v1',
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
          eventType: 'gathering',
          i18n: ['workshop', 'file-upload', 'shared/manager', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },
  {
    path: 'gathering-v1/:gatheringId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'gathering',
          mode : MODE_OF_ROUTES_ENUM.UPDATE,
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },
  {
    path: 'gathering-v1/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'gathering',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },
  {
    path: 'gathering-v1/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'gathering',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering.component').then(
            (m) => m.GatheringComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },

  {
    path: 'gathering-modification-v1',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'gathering',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering-modification/gathering-modification.component').then(
            (m) => m.GatheringModificationComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },
  {
    path: 'gathering-modification-v1/:gatheringId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'gathering',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering-modification/gathering-modification.component').then(
            (m) => m.GatheringModificationComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },
  {
    path: 'gathering-modification-v1/update/:updateGatheringModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'gathering',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/gathering/gathering-modification/gathering-modification.component').then(
            (m) => m.GatheringModificationComponent
          ),
        resolve: {
          list: GatheringResolver,
        },
      },
    ],
  },

  {
    path: 'gathering-preview-v1/:requestNumber',
    resolve: { preview: gatheringPreviewResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['gathering', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/gathering/gathering-preview/gathering-preview.component').then(
        (m) => m.GatheringPreviewComponent
      ),
  },
  {
    path: 'gathering-modification-preview-v1/:requestNumber',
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
];
