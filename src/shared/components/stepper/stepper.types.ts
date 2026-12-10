//#region Imports
import { Type } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
//#endregion

//#region Model-Driven Support

/**
 * Interface for models that work with the model-driven stepper
 */
export interface ModelStepperCompatible {
  /**
   * Build form configuration for this model
   * @returns Object with form field configurations
   */
  buildForm(): Record<string, any>;

  /**
   * Save the model
   * @returns Observable of the save operation
   */
  save(): Observable<any>;

  /**
   * Optional: Save as draft
   * @returns Observable of the draft save operation
   */
  saveDraft?(): Observable<any>;
}

//#endregion

//#region Common Utilities (types)

/**
 * Represents a value that may be returned synchronously, as a Promise, or as an Observable.
 * @template T The value type.
 *
 * Notes:
 * - For Observables used with this type, the host typically considers only the **first emission**.
 *   Implementations should complete the observable to avoid leaks.
 * - Useful for guards/hooks where you might call HTTP or read from a stream.
 */
export type MaybeAsync<T> = T | Promise<T> | Observable<T>;

/** Convenience alias for guard-like boolean results that may be async. */
export type GuardResult = MaybeAsync<boolean>;

/** Convenience alias for side-effect hooks that may be async. */
export type VoidMaybeAsync = MaybeAsync<void>;

/** Navigation handler for next/prev actions. Return false to prevent default navigation. */
export type NavigationHandler = (currentStep: string, targetStep: string | null) => GuardResult;

/** Cancel handler for wizard cancellation. */
export type CancelHandler = (currentStep: string) => VoidMaybeAsync;

//#endregion

//#region API exposed to steps & host

/**
 * Public runtime API injected into each step instance (via the host stepper).
 *
 * What it gives you:
 * - Navigation control (`goTo`, `next`, `prev`).
 * - Cross-step introspection (`formOf`, `valueOf`, `allValues`) without a shared service.
 * - UI hints (`complete`) to mark steps visually (no behavioral impact required).
 *
 * Lifecycle:
 * - A stable instance is provided once the step is created/attached and remains valid while the
 *   step instance is alive.
 *
 * Validation Policy (typical host behavior):
 * - `next()` / forward `goTo()` honor step/host policies such as `requireValidForm`, `beforeNext`,
 *   `canLeave`, and `canEnter`.
 * - `prev()` is usually non-blocking (no validation) for ergonomics.
 */
export interface StepperApi {
  /**
   * Navigate to a specific step by 0-based index or by string id.
   * @param idOrIndex Numeric index (0-based) or string id.
   *
   * Forward navigation should:
   * - Respect `requireValidForm` if current step is form-based.
   * - Optionally run component `beforeNext()` to patch/normalize/persist; may cancel navigation.
   * - Evaluate `canLeave(current)` and `canEnter(target)` in that order.
   *
   * Backward navigation:
   * - Commonly skips validation/guards but may still call `onLeave`/`onEnter` hooks.
   */
  goTo: (idOrIndex: string | number) => void;

  /**
   * Move to the next logical step.
   * - If the current `StepDefinition.nextId(get)` returns a string, that id is used (branching).
   * - If `nextId` returns `null | undefined`, linear progression to the next **visible** step applies.
   * - If there is no next step, hosts may treat this as a "finish" (e.g., submit).
   */
  next: () => void;

  /**
   * Move to the previous visible step.
   * - Usually does **not** enforce validation/guards to keep UX snappy for edits.
   */
  prev: () => void;

  /**
   * Cancel the wizard.
   * - Calls custom onCancel handler if provided.
   * - Emits cancelRequested event.
   */
  cancel: () => Promise<void>;

  /**
   * Mark a step as completed (presentation hint for ribbons/sidebars).
   * @param id Optional step id; defaults to the **current** step if omitted.
   * @remarks Purely advisory for UI; not required to affect navigation.
   */
  complete: (id?: string) => void;

  /** Returns true if a step with the given id is currently registered. */
  hasStep: (id: string) => boolean;

  /**
   * Returns the `FormGroup` of a step if it is form-based; otherwise `null`.
   * @example
   * const addressForm = api.formOf('address');
   * addressForm?.patchValue({ country: 'EG' });
   */
  formOf: (id: string) => FormGroup | null;

  /**
   * Returns a shallow snapshot of the form value for a step, strongly typed by `T`.
   * @example
   * interface Profile { name: string; email: string; }
   * const profile = api.valueOf<Profile>('profile');
   * console.log(profile?.email);
   */
  valueOf: <T = unknown>(id: string) => T | null;

  /**
   * Returns a plain object of all step values keyed by step id.
   * - Intended for review/submit screens or diagnostics.
   * - Steps without forms may be omitted (host-defined).
   */
  allValues: () => Record<string, unknown>;

  // Enhanced API methods

  /**
   * Check if a step is currently valid (uses caching for performance).
   * @param id Step id to validate.
   */
  isStepValid: (id: string) => Promise<boolean>;

  /**
   * Get the navigation history (visited step IDs in order).
   */
  getNavigationHistory: () => string[];

  /**
   * Check if navigation to a specific step is allowed.
   * @param id Step id to check.
   */
  canNavigateTo: (id: string) => Promise<boolean>;

  /**
   * Manually save current progress to localStorage (if auto-save is enabled).
   */
  saveProgress: () => void;

  /**
   * Load saved progress from localStorage (if auto-save is enabled).
   */
  loadProgress: () => boolean;

  /**
   * Get performance metrics for debugging.
   */
  getMetrics: () => {
    navigationCount: number;
    averageNavigationTime: number;
    slowestNavigation: number;
    validationCacheHits: number;
  };

  /**
   * Invalidate validation cache for a step or all steps.
   * @param id Optional step id; if omitted, invalidates all caches.
   */
  invalidateCache: (id?: string) => void;
}

//#endregion

//#region Component Contracts (implemented by steps)

/**
 * Minimal contract for a step component that may or may not use Reactive Forms.
 * - Use when your step is **not strictly form-centric** (custom validation, review screens, etc.).
 * - For Reactive Forms steps, prefer `FormWizardStepComponent`.
 */
export interface WizardStepComponent {
  /**
   * Runtime API provided by the host stepper.
   * - Use for navigation and reading other steps' forms/values.
   * - Treat as read-only; do not reassign.
   */
  stepper: StepperApi;

  /**
   * Called by the stepper **after** the component is attached and made visible.
   * - Initialize view-only data, autofocus elements, or start idempotent effects.
   * - Avoid heavy I/O here; for gatekeeping, prefer `canEnter` in `StepDefinition`.
   */
  onShown?(): void;

  /** Return false to block forward navigation, including when form validation is deferred. */
  beforeForward?(): boolean;

  /**
   * Optional validation hook for non-form steps.
   * - Return `false` (or async false) to block "Next".
   * - If `requireValidForm` is true for this step and a form is present, the `FormGroup.valid`
   *   check typically takes precedence over `isValid()`.
   */
  isValid?(): GuardResult;
}

/**
 * Contract for Reactive Forms-based step components.
 * - Extends `WizardStepComponent`.
 */
export interface FormWizardStepComponent extends WizardStepComponent {
  /**
   * The Reactive Form model for this step.
   * Contract:
   * - If `requireValidForm` is true in `StepDefinition`, either:
   *   - `form` must be constructed, or
   *   - `buildForm()` must be provided so the host can lazily construct it.
   */
  form: FormGroup;

  /**
   * Optional factory to lazily build the form.
   * - Host calls this if `requireValidForm` is true and `form` is not yet set.
   * - Should be **pure** and idempotent; avoid side effects.
   */
  buildForm?(): FormGroup;

  /**
   * Optional hook executed **immediately before** a successful forward navigation.
   * - Return `false` (or async false) to cancel navigation.
   * - Ideal place to patch/normalize values or perform quick persistence.
   */
  beforeNext?(): GuardResult;

  /**
   * Optional hook called when "Next" is blocked because this step's form is invalid
   * (`requireValidForm`), after the controls were marked as touched.
   * - Use it when errors can be hidden (e.g. inside a collapsed accordion panel): open the
   *   section and scroll to the first invalid input. The stepper shows the validation warning.
   * - When implemented, the stepper skips its own scroll to the first error.
   */
  onInvalidNext?(): void;
}

//#endregion

//#region Read-only accessor for config/guards

/**
 * Read-only access surface used by config predicates/guards in `StepDefinition`.
 * - Enables context-free, testable logic that can inspect other steps.
 */
export interface StepAccessor {
  /** Returns true if a step with the given id is currently registered. */
  has: (id: string) => boolean;

  /** Returns the `FormGroup` for a step, if present; otherwise `null`. */
  form: (id: string) => FormGroup | null;

  /**
   * Returns the current value snapshot for a step, if present; otherwise `null`.
   * @template T The expected value type for the step.
   */
  value: <T = unknown>(id: string) => T | null;
}

//#endregion

//#region PrimeNG UI hints (optional; UI-only, minimal)

/**
 * PrimeNG-specific decoration for headers/panels.
 * - Purely presentational; **does not** affect navigation/validation.
 * - Safe to ignore in headless hosts.
 */
export interface PrimeStepUi {
  /** Icon class for header (e.g., 'pi pi-user'). */
  icon?: string;
  /** Small badge (number/text) next to the label. */
  badge?: string | number;
  /**
   * Disable header click in PrimeNG UI (dynamic allowed).
   * Headless rules still apply; this only affects header interactivity.
   */
  disabled?: (get: StepAccessor) => boolean;
  /** Extra CSS class for the header node (<p-step>). */
  headerClass?: string;
  /** Extra CSS class for the panel node (<p-step-panel>). */
  panelClass?: string;
  /** Tooltip for the header label. */
  tooltip?: string;
  /** Tooltip placement. */
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

//#endregion

//#region Declarative definition for a single step

/**
 * Declarative configuration for a wizard/stepper step.
 *
 * Design goals:
 * - Context-free predicates & guards (receive `StepAccessor`).
 * - Optional form usage (non-form steps validate via `isValid()`).
 * - Branching via `nextId(get)`.
 * - Centralized UX validation policy (mark touched, scroll to first error).
 */
export interface StepDefinition {
  // ─── Identity & presentation ───

  /**
   * Unique stable identifier for the step.
   * - Used as the key in final payloads and in guards/predicates.
   * - Prefer short, URL-safe strings (e.g., 'profile', 'attachments').
   */
  id: string;

  /** Human-readable label for UI elements such as headers/sidebars. */
  label: string;
  /** Human-readable label for UI elements such as headers/sidebars. */
  stepName: string;
  /**
   * Component to mount for this step.
   * - Can implement `WizardStepComponent` (non-form) or `FormWizardStepComponent` (form-centric).
   */
  component: Type<WizardStepComponent>;

  // ─── Visibility & flow (all optional) ───

  /**
   * Controls whether this step is visible/participates in navigation.
   * @default `() => true`
   * @remarks Hidden steps are skipped and typically omitted from payloads.
   */
  visible?: (get: StepAccessor) => boolean;

  /**
   * UI-only predicate to mark a step as "completed" (checkmarks, progress, etc.).
   * @remarks No behavioral effect; hosts may query this for decoration.
   */
  completed?: (get: StepAccessor) => boolean;

  /**
   * Guard evaluated before entering this step.
   * - Return/resolve `false` to block entry.
   * - Keep quick; heavy I/O will degrade UX.
   */
  canEnter?: (get: StepAccessor) => GuardResult;

  /**
   * Guard evaluated when leaving this step (after validations).
   * Ordering on "Next" (typical host):
   *  1) Validate form if `requireValidForm`.
   *  2) Call component `beforeNext?()`.
   *  3) Evaluate `canLeave(current)`.
   *  4) Evaluate `canEnter(target)`.
   */
  canLeave?: (get: StepAccessor) => GuardResult;

  /**
   * Hook invoked upon entering this step (fire-and-forget).
   * - Use for small lookups, resetting ephemeral state, telemetry, etc.
   * - For gating, prefer `canEnter`.
   */
  onEnter?: (get: StepAccessor) => VoidMaybeAsync;

  /**
   * Hook invoked upon leaving this step (fire-and-forget).
   * - Use for cleanup or light persistence. For pre-navigation mutations,
   *   prefer the step component's `beforeNext`.
   */
  onLeave?: (get: StepAccessor) => VoidMaybeAsync;

  /**
   * Optionally select the next step id dynamically (branching).
   * - Return a string id to override linear order.
   * - Return `null | undefined` to fall back to the next visible step.
   * - Keep pure; avoid side effects here.
   */
  nextId?: (get: StepAccessor) => string | null | undefined;

  // ─── UX labels (optional) ───

  /** Custom label for the "Next" button (host renders). */
  nextLabel?: string;

  /** Custom label for the "Previous" button (host renders). */
  prevLabel?: string;

  // ─── Form policy (optional; forms are NOT required by default) ───

  /**
   * If `true`, this step must expose a **valid** `FormGroup` to proceed.
   * @default false
   * Contract:
   * - Provide `form: FormGroup`, or
   * - Provide `buildForm()` for host to construct lazily.
   */
  requireValidForm?: boolean;

  /**
   * If invalid on "Next", mark **all controls as touched** to surface messages.
   * @default true
   */
  markAllOnInvalidNext?: boolean;

  /**
   * If invalid on "Next", attempt to **scroll to the first invalid control**.
   * @default true
   */
  scrollToFirstError?: boolean;

  /**
   * Optional FormGroup for this step.
   * - If provided, the stepper will automatically inject this form into the step component.
   * - Takes precedence over component's buildForm() method.
   */
  form?: FormGroup;

  // ─── Model-driven support (optional) ───

  /**
   * Optional model for this step.
   * - If provided, the stepper will automatically build the form using model.buildForm()
   * - The model will be updated with form data and saved automatically
   * - Must implement ModelStepperCompatible interface
   */
  model?: ModelStepperCompatible;

  /* ───── PrimeNG decoration (optional; UI-only) ───── */

  /**
   * PrimeNG-specific hints (icons, badges, header/panel classes, disabled, tooltips).
   * Ignored by headless logic; used only by PrimeNG headers/panels.
   */
  prime?: PrimeStepUi;
}

/* Example (reference only, not executed):
export const STEPS = defineSteps([
  {
    id: 'profile',
    label: 'Profile',
    component: ProfileStepComponent, // implements FormWizardStepComponent
    requireValidForm: true,
    canLeave: (get) => !!get.value<{ name: string }>('profile')?.name?.trim(),
    nextLabel: 'Continue',
    prime: { icon: 'pi pi-user', badge: 1 }
  },
  {
    id: 'attachments',
    label: 'Attachments',
    component: AttachmentsStepComponent, // implements FormWizardStepComponent
    visible: (get) => !!get.value<{ needDocs: boolean }>('profile')?.needDocs,
    nextId: (get) => (get.value<{ fastTrack?: boolean }>('profile')?.fastTrack ? 'review' : undefined),
    prime: { icon: 'pi pi-paperclip', headerClass: 'my-step' }
  },
  {
    id: 'review',
    label: 'Review & Submit',
    component: ReviewStepComponent, // implements WizardStepComponent
    prime: { icon: 'pi pi-check' }
  }
] as const);
*/

//#endregion

//#region Helper to declare steps with literal id inference

/**
 * Strongly typed helper to declare an immutable list of steps with **literal inference**.
 * @typeParam T A readonly array of `StepDefinition`.
 * @param steps The steps to register, ideally declared with `as const`.
 * @returns The same array, preserving literal types for `id`, etc.
 *
 * Why:
 * - Keeps `steps[number]['id']` as a string **literal union** for safer navigation code.
 */
export const defineSteps = <T extends ReadonlyArray<StepDefinition>>(steps: T) => steps;

//#endregion
