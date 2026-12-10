import { Routes } from '@angular/router';
import { I18nGuard } from '@core/guards/i18n.guard';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { WorkshopResolver } from '@core/resolvers/meeting/workshop/workshop.resolver';
import { workshopPreviewResolver } from '@core/resolvers/workshop/workshop/preview.resolver';
import { workshopModificationSummaryResolver } from '@core/resolvers/services/meetings/workshop-modification-summary.resolver';
import {
  SystemSettingsResolver,
  CancellationGetPagedResolver,
  CancellationDraftResolver,
} from '@core/resolvers/gatheringModification/gatheringModification.resolver';
import { workshopGetPagedResolver } from '@core/resolvers/workshopModification/workshopModification.resolver';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';

export const workshopRoutes: Routes = [
  {
    path: 'workshop-v1',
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
          eventType: 'workshop',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['workshop', 'file-upload', 'shared/manager', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop.component').then(
            (m) => m.WorkshopComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  {
    path: 'workshop-v1/:workshopId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'workshop',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop.component').then(
            (m) => m.WorkshopComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  {
    path: 'workshop-v1/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'workshop',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop.component').then(
            (m) => m.WorkshopComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  {
    path: 'workshop-v1/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'workshop',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop.component').then(
            (m) => m.WorkshopComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },

  {
    path: 'workshop-modification-v1',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'workshop',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop-modification/workshop-modification.component').then(
            (m) => m.WorkshopModificationComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  {
    path: 'workshop-modification-v1/:workshopId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'workshop',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop-modification/workshop-modification.component').then(
            (m) => m.WorkshopModificationComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  {
    path: 'workshop-modification-v1/update/:updateWorkshopModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'workshop',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/workshop/workshop-modification/workshop-modification.component').then(
            (m) => m.WorkshopModificationComponent
          ),
        resolve: {
          list: WorkshopResolver,
        },
      },
    ],
  },
  {
    path: 'workshop-preview-v1/:requestNumber',
    resolve: { preview: workshopPreviewResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['workshop', 'file-upload', 'shared/manager'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/workshop/workshop-preview/workshop-preview.component').then(
        (m) => m.WorkshopPreviewComponent
      ),
  },
  {
    path: 'workshop-modification-preview-v1/:requestNumber',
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
    path: 'workshop-v1/:requestNumber/cancellation/create',
    resolve: { workshopDetails: workshopGetPagedResolver },

    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/workshop/workshop-cancel/workshop-cancelletion.component').then(
        (m) => m.WorkshopCancelletionComponent
      ),
  },

  {
    path: 'workshop-v1/:requestNumber/cancellation/update/:CancellationrequestNumber',
    resolve: {
      workshopDetails: workshopGetPagedResolver,
      SystemSettings: SystemSettingsResolver,
      CancellationDetails: CancellationGetPagedResolver,
    },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/workshop/workshop-cancel/workshop-cancelletion.component').then(
        (m) => m.WorkshopCancelletionComponent
      ),
  },
  {
    path: 'workshop-v1/:requestNumber/cancellation/draft/:requestNumber',
    resolve: {
      workshopDetails: workshopGetPagedResolver,
      SystemSettings: SystemSettingsResolver,
      draftDetails: CancellationDraftResolver,
    },
    data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('@features/pages/meeting/workshop/workshop-cancel/workshop-cancelletion.component').then(
        (m) => m.WorkshopCancelletionComponent
      ),
  },
];
