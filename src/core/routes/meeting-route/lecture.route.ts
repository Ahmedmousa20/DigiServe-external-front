import { Routes } from '@angular/router';
import { I18nGuard } from '@core/guards/i18n.guard';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { LectureResolver } from '@core/resolvers/meeting/lecture/lecture.resolver';
import { lectureModificationResolver } from '@core/resolvers/meeting/lecture-modification.resolver';
import { lectureModificationSummaryResolver } from '@core/resolvers/services/meetings/Lecture/lecture-modification-summary.resolver';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';

export const lectureRoutes: Routes = [
  {
    path: 'lecture-v1',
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
          eventType: 'lecture',
          i18n: ['workshop', 'file-upload', 'shared/manager', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture.component').then(
            (m) => m.LectureComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },
  {
    path: 'lecture-v1/:lectureId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'lecture',
          mode: MODE_OF_ROUTES_ENUM.UPDATE,
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture.component').then(
            (m) => m.LectureComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },
  {
    path: 'lecture-v1/draft/:requestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'lecture',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture.component').then(
            (m) => m.LectureComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },
  {
    path: 'lecture-v1/copy/:requestNumberCopy',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'lecture',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture.component').then(
            (m) => m.LectureComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },

  {
    path: 'lecture-modification-v1',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'lecture',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture-modification/lecture-modification.component').then(
            (m) => m.LectureModificationComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },
  {
    path: 'lecture-modification-v1/:lectureId',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'lecture',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture-modification/lecture-modification.component').then(
            (m) => m.LectureModificationComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },
  {
    path: 'lecture-modification-v1/update/:updateLectureModificationRequestNumber',
    children: [
      {
        path: '',
        redirectTo: 'step/1',
        pathMatch: 'full',
      },
      {
        path: 'step/:stepNumber',
        data: {
          eventType: 'lecture',
          roles: [ROLES_ENUM.APPLICANT],
          i18n: ['file-upload', 'shared/manager', 'workshop', 'gathering'],
        },
        canActivate: [I18nGuard],
        loadComponent: () =>
          import('@features/pages/meting/lecture/lecture-modification/lecture-modification.component').then(
            (m) => m.LectureModificationComponent
          ),
        resolve: {
          list: LectureResolver,
        },
      },
    ],
  },
  {
    path: 'lecture-preview-v1/:lectureRequestNumber',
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
    path: 'lecture-modification-preview-v1/:requestNumber',
    data: { roles: [ROLES_ENUM.APPLICANT] },
    resolve: {
      lectureModificationDetails: lectureModificationSummaryResolver,
    },
    loadComponent: () =>
      import('@features/pages/meeting/lecture/lecture-modification-preview/lecture-modification-preview.component').then(
        (m) => m.LectureModificationPreviewComponent
      ),
  },
];
