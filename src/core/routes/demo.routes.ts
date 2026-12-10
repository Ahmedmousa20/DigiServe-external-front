// #region Imports
import { Routes } from '@angular/router';
// #endregion

// #region Demo Routes
export const demoRoutes: Routes = [
  // #region Component Demos
  {
    path: 'wizard-demo',
    loadComponent: () =>
      import('../../features/demo/wizard-demo/wizard-demo.component').then(
        (m) => m.WizardDemoComponent
      ),
    title: 'Wizard Demo',
  },
  {
    path: 'stepper-demo',
    loadComponent: () =>
      import('../../features/demo/stepper-demo/stepper-demo.component').then(
        (m) => m.StepperDemoComponent
      ),
    title: 'Stepper Component Demo',
  },
  // #endregion

  // #region Stepper Examples
  {
    path: 'stepper-examples',
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            '../../shared/components/stepper/examples/showcase/example-showcase.component'
          ).then((m) => m.ExampleShowcaseComponent),
        title: 'Stepper Examples - Showcase',
      },
      {
        path: 'basic',
        loadComponent: () =>
          import(
            '../../shared/components/stepper/examples/basic-example/basic-stepper-example.component'
          ).then((m) => m.BasicStepperExampleComponent),
        title: 'Basic Stepper Example',
      },
      {
        path: 'navigation-override',
        loadComponent: () =>
          import(
            '../../shared/components/stepper/examples/navigation-override-example/navigation-override-example.component'
          ).then((m) => m.NavigationOverrideExampleComponent),
        title: 'Navigation Override Example',
      },
      {
        path: 'advanced-features',
        loadComponent: () =>
          import(
            '../../shared/components/stepper/examples/advanced-features-example/advanced-features-example.component'
          ).then((m) => m.AdvancedFeaturesExampleComponent),
        title: 'Advanced Features Example',
      },
    ],
  },
  // #endregion
];
// #endregion