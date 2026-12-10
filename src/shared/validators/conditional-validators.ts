import { AbstractControl, ValidatorFn } from '@angular/forms';

/**
 * Conditionally applies (or removes) a group of validators on an Angular Reactive Forms control.
 *
 * Why this helper exists:
 * - Angular validators live on the FormControl/FormGroup model, not the template.
 * - Conditional validation is best handled by dynamically setting validators when some condition changes.
 * - When you update validators you MUST call `updateValueAndValidity()` so Angular recalculates errors/status.
 *
 * What this helper does:
 * - If `condition === true`  → it applies the provided validators (optionally merging with existing ones).
 * - If `condition === false` → it removes the validators that were applied by this helper (or clears all, based on options).
 * - It optionally resets the control value, disables/enables the control, and controls event emission.
 *
 * IMPORTANT LIMITATION / BEST PRACTICE:
 * - Angular does not expose a reliable public API to "remove only validator X" once it's set, because validators
 *   are typically composed functions. So you must choose a strategy:
 *   1) "replace" strategy: set exactly the validators you want when condition is true, else set exactly a fallback.
 *   2) "clearAllOnFalse": clear all validators when condition is false (simple but may remove other validators).
 *
 * This helper supports BOTH strategies via `options`.
 *
 * Typical usage (recommended "replace" strategy):
 * ```ts
 * const emailCtrl = this.form.get('email')!;
 * const isCompanyCtrl = this.form.get('isCompany')!;
 *
 * isCompanyCtrl.valueChanges.subscribe(isCompany => {
 *   applyValidatorsIf(emailCtrl, !!isCompany, [Validators.required, Validators.email], {
 *     falseValidators: [Validators.email],     // keep email format check even when not required
 *     resetOnFalse: false,                     // don't wipe user's input
 *     emitEvent: false                         // avoid loops when inside subscriptions
 *   });
 * });
 * ```
 *
 * @param control The control to update validators on (FormControl, FormGroup, or FormArray).
 * @param condition If true, apply `trueValidators`. If false, apply the "false" behavior.
 * @param trueValidators Validators to apply when condition is true.
 * @param options Optional behavior controls (see below).
 */
export function applyValidatorsIf(
  control: AbstractControl,
  condition: boolean,
  trueValidators: ValidatorFn[],
  options?: {
    /**
     * Validators to apply when `condition` is false.
     *
     * RECOMMENDED: Provide this for "replace" strategy.
     * - When `condition` is false, the control will have exactly these validators.
     * - When `condition` is true, the control will have exactly `trueValidators`.
     *
     * If omitted:
     * - behavior depends on `clearAllOnFalse` (see below).
     */
    falseValidators?: ValidatorFn[];

    /**
     * If true AND `falseValidators` is omitted:
     * - All validators will be cleared when condition is false.
     *
     * If false AND `falseValidators` is omitted:
     * - The helper will keep the current validators when condition is false (no removal).
     *
     * Default: true (safe + predictable for simple scenarios).
     */
    clearAllOnFalse?: boolean;

    /**
     * If true, merges `trueValidators` with existing validators instead of replacing them.
     *
     * WARNING:
     * - Merging can accidentally duplicate validators (not harmful, but redundant).
     * - Removing only the validators you merged later is not reliably possible (Angular composes validators).
     * - Prefer the "replace" strategy unless you have a strong reason to merge.
     *
     * Default: false (replace).
     */
    mergeWithExisting?: boolean;

    /**
     * If true, control will be reset when `condition` becomes false.
     *
     * Use this when the field becomes irrelevant and you want to clear stale values.
     * Example: discountAmount should reset when hasDiscount becomes false.
     *
     * Default: false.
     */
    resetOnFalse?: boolean;

    /**
     * If provided, enables/disables the control based on condition.
     * - When condition is true → enabled
     * - When condition is false → disabled (and excluded from validation/submission)
     *
     * Use disabling when the field should not participate in submission at all.
     *
     * Default: undefined (do not change enabled/disabled state).
     */
    disableOnFalse?: boolean;

    /**
     * Whether `updateValueAndValidity()` should emit events.
     *
     * When calling inside a `valueChanges` subscription, you often want `emitEvent: false`
     * to avoid feedback loops and unnecessary extra emissions.
     *
     * Default: true.
     */
    emitEvent?: boolean;

    /**
     * If true, also mark the control as touched when condition becomes true.
     * Useful when you want to immediately show validation errors after enabling a requirement.
     *
     * Default: false.
     */
    markAsTouchedOnTrue?: boolean;
  }
): void {
  const {
    falseValidators,
    clearAllOnFalse = true,
    mergeWithExisting = false,
    resetOnFalse = false,
    disableOnFalse,
    emitEvent = true,
    markAsTouchedOnTrue = false,
  } = options ?? {};

  // Optionally enable/disable the control based on the condition.
  // Note: Disabled controls are excluded from validation and from form.value.
  if (disableOnFalse === true) {
    if (condition) control.enable({ emitEvent });
    else control.disable({ emitEvent });
  }

  if (condition) {
    // Apply validators for TRUE case:
    // - Replace by default (recommended for predictability).
    // - Optionally merge with existing validators.
    if (mergeWithExisting) {
      const current = control.validator ? [control.validator] : [];
      // Angular validators are functions; existing `control.validator` may be a composed function.
      // Merging is best-effort: we keep the existing validator function and add new ones.
      control.setValidators([...current, ...trueValidators]);
    } else {
      control.setValidators(trueValidators);
    }

    if (markAsTouchedOnTrue) {
      control.markAsTouched();
    }

    // Recompute validation state after modifying validators.
    control.updateValueAndValidity({ emitEvent });
    return;
  }

  // FALSE case:

  // Optional reset when the field becomes irrelevant.
  if (resetOnFalse) {
    control.reset(undefined, { emitEvent });
  }

  if (falseValidators) {
    // Replace strategy (recommended): explicitly define validators for the false case.
    control.setValidators(falseValidators);
  } else if (clearAllOnFalse) {
    // Simple strategy: clear all validators.
    // Be careful if the control had important validators unrelated to this condition.
    control.clearValidators();
  } else {
    // Do nothing: keep existing validators.
    // Useful when you only want to "add when true" but never remove.
  }

  // Always re-run validation after changing validator configuration.
  control.updateValueAndValidity({ emitEvent });
}
