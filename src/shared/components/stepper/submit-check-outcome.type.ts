/**
 * Result of the stepper's finish-time check in deferValidationMode 'full'.
 * `invalid` lists the indexes of all steps whose form is invalid, in step order.
 */
export type SubmitCheckOutcome =
  | { kind: 'submit' }
  | { kind: 'invalid-form'; invalid: number[] }
  | { kind: 'invalid-rule'; index: number; invalid: number[] }
  | { kind: 'cancelled' }
  | { kind: 'error' };
