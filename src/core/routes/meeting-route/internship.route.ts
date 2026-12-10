import { Routes } from '@angular/router';
import { I18nGuard } from '@core/guards/i18n.guard';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { InternshipResolver } from '@core/resolvers/meeting/internship/internship.resolver';
import { InternshipPreviewResolver } from '@core/resolvers/internship/internship/preview.resolver';
import { internshipModificationSummaryResolver } from '@core/resolvers/services/meetings/internship-modification-summary.resolver';
import { internshipGetPagedResolver } from '@core/resolvers/internshipModification/internshipModification.resolver';
import {
  SystemSettingsResolver as internshipSystemSettingsResolver,
  CancellationGetPagedResolver as internshipCancellationGetPagedResolver,
} from '@core/resolvers/internshipModification/internshipModification.resolver';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';

export const internshipRoutes: Routes = [
  {
    path: 'internship-v1',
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
          eventType: 'internship',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['workshop', 'file-upload', 'shared/manager', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },
  {
    path: 'internship-v1/:internshipId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'internship',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },
  {
    path: 'internship-v1/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'internship',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },
  {
    path: 'internship-v1/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'internship',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship.component').then(
            (m) => m.InternshipComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },

  {
    path: 'internship-modification-v1',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'internship',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship-modification/internship-modification.component').then(
            (m) => m.InternshipModificationComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },
  {
    path: 'internship-modification-v1/:internshipId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'internship',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship-modification/internship-modification.component').then(
            (m) => m.InternshipModificationComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },
  {
    path: 'internship-modification-v1/update/:updateInternshipModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'internship',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'internship', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/internship/internship-modification/internship-modification.component').then(
            (m) => m.InternshipModificationComponent
          ),
        resolve: {
          list: InternshipResolver,
        },
      },
    ],
  },
  {
    path: 'internship-preview-v1/:requestNumber',
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      i18n: ['internship', 'shared/manager', 'file-upload', 'gathering'],
    },
    canActivate: [I18nGuard],
    resolve: { preview: InternshipPreviewResolver },
    loadComponent: () =>
      import('@features/pages/meeting/internship/training-course-preview/training-course-preview.component').then(
        (m) => m.TrainingCoursePreviewComponent
      ),
  },
  {
    path: 'internship-modification-preview-v1/:requestNumber',
    resolve: { list: internshipModificationSummaryResolver },
    data: { roles: [ROLES_ENUM.APPLICANT], i18n: ['internship'] },
    canActivate: [I18nGuard],
    loadComponent: () =>
      import('@features/pages/meeting/internship/internship-modification/internship-modification-preview/internship-modification-preview.component').then(
        (m) => m.InternshipModificationPreviewComponent
      ),
  },
  {
    path: 'internship-v1/:requestNumber/cancellation/create',
    resolve: {
      internshipDetails: internshipGetPagedResolver,
    },
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      i18n: ['shared/manager', 'file-upload', 'internship', 'gathering'],
    },
    loadComponent: () =>
      import('@features/pages/meeting/internship/internship-cancel/internship-cancelletion.component').then(
        (m) => m.InternshipCancelletionComponent
      ),
  },
  {
    path: 'internship-v1/:requestNumber/cancellation/update/:CancellationrequestNumber',
    resolve: {
      internshipDetails: internshipGetPagedResolver,
      SystemSettings: internshipSystemSettingsResolver,
      CancellationDetails: internshipCancellationGetPagedResolver,
    },
    data: {
      roles: [ROLES_ENUM.APPLICANT],
      i18n: ['shared/manager', 'file-upload', 'internship', 'gathering'],
    },
    loadComponent: () =>
      import('@features/pages/meeting/internship/internship-cancel/internship-cancelletion.component').then(
        (m) => m.InternshipCancelletionComponent
      ),
  },
];
