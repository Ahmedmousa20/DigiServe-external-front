//#region Public API Surface
/**
 * Barrel file for the wizard stepper component.
 *
 * Re-exporting the public models/contracts and the standalone component
 * keeps consumer imports tidy and future-proof:
 *
 *  import { ConfigStepperComponent, defineSteps, StepDefinition } from '@shared/components/stepper';
 */

// Models & helpers (types only; erased at compile time)
export * from './stepper.types';

// Wizard stepper component (standalone)
export { ConfigStepperComponent } from './config-stepper.component';

// Base class for stepper host components
export { BaseStepperHostComponent } from './base-stepper-host.component';

// Reusable stepper footer component
export { StepperFooterComponent } from './stepper-footer.component';

// Examples (for documentation and testing)
export * from './examples';

// Legacy enhanced example (deprecated - use ExampleShowcaseComponent)
export { EnhancedStepperExampleComponent } from './enhanced-stepper-example';

//#endregion
