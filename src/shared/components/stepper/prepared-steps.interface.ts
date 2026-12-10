import { WizardStepComponent } from './stepper.types';

/**
 * Steps set up in the stepper's hidden container (deferValidationMode 'full') while step `forIndex`
 * is on screen.
 */
export interface PreparedSteps {
  forIndex: number;
  /** Hidden instance per step index (the step on screen is not included). */
  instances: Map<number, WizardStepComponent>;
  /** Resolves when the hidden steps have loaded their data. */
  ready: Promise<void>;
}
