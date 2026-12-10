// #region Imports
import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth-guard';
import { ROLES_ENUM } from '@core/enums/roles-enum';
import { authRoutes } from './auth.routes';
import { adminRoutes } from './admin.routes';
import { demoRoutes } from './demo.routes';
import { ApplicationInboxResolver } from '@core/resolvers/services/applicationInboxRequest.resolver';
import { InformativeResolver } from '@core/resolvers/exhibition/informative/informative.resolver';
import { initialRedirectGuard } from '@core/guards/initial-redirect.guard';
import { InitialRedirectComponent } from '@shared/redirect/InitialRedirectComponent.component';
import { workshopRoutes } from './meeting-route/workshop.routes';
import { internshipRoutes } from './meeting-route/internship.route';
import { lectureRoutes } from './meeting-route/lecture.route';
import { gatheringRoutes } from './meeting-route/gathering.route';
import { seminarRoutes } from './summit-route/seminar.route';
import { accompanyingConsumptiveRoutes } from './summit-route/accompanying-consumptive.route';
import { accompanyingCommercialRoutes } from './summit-route/accompanying-commercial.route';
import { visaRoutes } from './visa/visa.route';
// #endregion

// #region Route Configuration
export const routes: Routes = [
  // #region Root Configuration
  {
    path: '',
    pathMatch: 'full',
    component: InitialRedirectComponent,
    canActivate: [initialRedirectGuard],
  },
  // #endregion

  // #region Protected Routes
  {
    path: '',
    canActivate: [authGuard],
    // data: { roles: [ROLES_ENUM.APPLICANT] },
    loadComponent: () =>
      import('../../shared/layout/main/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    children: [
      ...adminRoutes,
      ...demoRoutes,
      ...workshopRoutes,
      ...lectureRoutes,
      ...internshipRoutes,
      ...gatheringRoutes,
      ...seminarRoutes,
     ...accompanyingConsumptiveRoutes,
      ...accompanyingCommercialRoutes,
    ...visaRoutes
    ],
  },

  // #endregion

  // #region Public Routes
  {
    path: '',
    loadComponent: () =>
      import('../../shared/layout/auth/auth-layout/auth-layout.component').then(
        (m) => m.AuthLayoutComponent
      ),
    children: authRoutes,
  },
  // #endregion

  // #region Error Pages
  {
    path: '404',
    loadComponent: () =>
      import('../../shared/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },

  {
    path: '401',
    loadComponent: () =>
      import('../../shared/unauthorized/unauthorized.component').then(
        (m) => m.UnauthorizedComponent
      ),
  },
  // {
  //   path: 'my-orders',
  //   loadComponent: () =>
  //     import('../../features/pages/orders/my-orders/my-orders.component').then(
  //       (m) => m.MyOrdersComponent
  //     ),
  // },

  // #endregion

  // #region Fallback
  { path: '**', redirectTo: '404' },
  // #endregion
];
// #endregion
