//#region imports

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ViewContainerRef,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ComponentRef,
  Type,
  inject,
} from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription, filter, take } from 'rxjs';
import { SpinnerService } from '@core/services/shared/spinner.service';
import { ToastService } from '@core/services/shared/toast.service';

import {
  StepDefinition,
  StepperApi,
  defineSteps,
  StepAccessor,
  WizardStepComponent,
  FormWizardStepComponent,
  NavigationHandler,
  CancelHandler,
} from './stepper.types';
import { PreparedSteps } from './prepared-steps.interface';
import { SubmitCheckOutcome } from './submit-check-outcome.type';

/* PrimeNG UI (headers & breadcrumb) */
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { StepsModule } from 'primeng/steps';
import { Stepper, StepperModule } from 'primeng/stepper';
import { TranslateModule } from '@ngx-translate/core';

//#endregion

//#region Component

@Component({
  selector: 'config-stepper',
  standalone: true,
  imports: [CommonModule, BreadcrumbModule, StepsModule, StepperModule, TranslateModule],
  templateUrl: './config-stepper.component.html',
  styleUrls: ['./config-stepper.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfigStepperComponent implements OnInit {
  //#region Inputs — Core

  /**
   * Ordered list of steps (full pipeline). Visibility is evaluated dynamically.
   */
  @Input({ required: true }) steps!: ReadonlyArray<StepDefinition>;

  /**
   * If true (default), forward movement is **linear**: you can't jump forward
   * unless current step passes validation/guards. Backward jumps are always allowed.
   */
  @Input() linear = true;

  /**
   * Defer form validation and beforeNext hooks to the final submit.
   * - "Next" and header clicks skip deferred rules and still honor beforeForward hooks.
   * - On submit every visible step is checked in order (form validity + the step's
   *   `beforeNext` hook) and the wizard jumps to the first one that fails.
   */
  @Input() deferValidation = false;

  /**
   * How the wizard behaves while `deferValidation` is on (ignored otherwise):
   *
   * - 'basic' (default): on submit, steps are checked in order and the wizard jumps to the first one
   *   that fails. A step that was not opened in this session counts as failing if it has a
   *   `beforeNext` hook, so the user has to pass through it once.
   *
   * - 'full': recommended for new usages.
   *   - On submit every step is first set up out of sight (hidden container) and the stepper waits for
   *     their data, because steps switch their required fields in ngOnInit / after loading lookups.
   *     Then all forms and all step hooks are checked. The user stays on the current step and is only
   *     moved if something is really wrong: straight to the first invalid step, with errors marked on
   *     every invalid input of every step and the first invalid input focused, or to the step whose
   *     own rule failed (its dialog explains why).
   *   - Step hooks (`beforeNext` / `isValid`) and their dialogs run only in that submit check, never
   *     on "Next" or a header click. Steps must not rely on `beforeNext` side effects while navigating.
   *   - A header click during the submit check cancels it and goes to the clicked step.
   */
  @Input() deferValidationMode: 'basic' | 'full' = 'basic';

  /** Global defaults (individual steps can override). */
  @Input() defaultRequireValidForm = false;
  @Input() defaultMarkAllOnInvalidNext = true;
  @Input() defaultScrollToFirstError = true;

  /**
   * Optional starting position (index or id). If omitted, the first **visible** step is used.
   */
  @Input() startAt?: number | string;

  /** Enable debug mode for development (logs navigation events). */
  @Input() debug = false;

  /** Auto-save form data to localStorage with this key prefix. */
  @Input() autoSaveKey?: string;

  /** Maximum time to wait for async guards/hooks (ms). */
  @Input() asyncTimeout = 10000;

  /** Custom next handler. Return false to prevent default navigation. */
  @Input() onNext?: NavigationHandler;

  /** Custom previous handler. Return false to prevent default navigation. */
  @Input() onPrev?: NavigationHandler;

  /** Custom cancel handler. */
  @Input() onCancel?: CancelHandler;

  //#endregion

  //#region Inputs — PrimeNG header & breadcrumb (full set you'll typically need)

  /**
   * Orientation for 'stepper' mode:
   *  - 'horizontal' → headers on top (default)
   *  - 'vertical'   → headers on the side (list) + panels on the right
   */
  @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';

  /** Enable optional <p-step-panels> below the stepper headers (presentation only). */
  @Input() useStepPanels = true;

  /** Make <p-steps> read-only (disables header clicks). */
  @Input() stepsReadonly = false;

  /** Optional CSS class for <p-steps> root. */
  @Input() stepsStyleClass?: string;

  /** Optional CSS class for <p-stepper> root. */
  @Input() stepperStyleClass?: string;

  /** When true, render a breadcrumb above the headers. */
  @Input() showBreadcrumb = false;

  /** Breadcrumb "home" item (icon/link). Pass null to hide the home icon. */
  @Input() breadcrumbHome?: MenuItem = { icon: 'pi pi-home', routerLink: '/' } as MenuItem;

  /** Optional CSS class for <p-breadcrumb>. */
  @Input() breadcrumbStyleClass?: string;

  /**
   * Allow clicking step headers to request navigation (both p-steps and p-stepper).
   * Set false to ignore header clicks even if the PrimeNG components are clickable.
   */
  @Input() headerClickable = true;

  /** Run the host's beforeNext handler when a later step header is clicked. */
  @Input() runBeforeNextOnHeaderClick = false;

  //#endregion

  //#region Outputs

  /** Fires whenever the active step changes (after mount). */
  @Output() stepChange = new EventEmitter<{
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }>();

  /**
   * Fires when the wizard finishes (no next visible step).
   * Payload is a shallow snapshot of all step forms keyed by step id.
   */
  @Output() submit = new EventEmitter<Record<string, unknown>>();

  /** Fires when navigation is blocked by validation or guards. */
  @Output() navigationBlocked = new EventEmitter<{
    from: string;
    to: string;
    reason: 'validation' | 'guard' | 'hook';
    details?: string;
  }>();

  /** Fires when an error occurs during navigation. */
  @Output() navigationError = new EventEmitter<{
    step: string;
    error: Error;
    phase: 'validation' | 'guard' | 'hook' | 'render';
  }>();

  /** Fires when form data is auto-saved. */
  @Output() autoSaved = new EventEmitter<{ stepId: string; data: unknown }>();

  /** Fires before next navigation. Return false to prevent default behavior. */
  @Output() beforeNext = new EventEmitter<{
    currentStep: string;
    nextStep: string | null;
    preventDefault: () => void;
  }>();

  /** Fires before previous navigation. Return false to prevent default behavior. */
  @Output() beforePrev = new EventEmitter<{
    currentStep: string;
    prevStep: string | null;
    preventDefault: () => void;
  }>();

  /** Fires when cancel is requested. */
  @Output() cancelRequested = new EventEmitter<{ currentStep: string }>();

  //#endregion

  //#region View anchor

  /** Dynamic host where the active step component is rendered. */
  @ViewChild('host', { read: ViewContainerRef, static: true }) host!: ViewContainerRef;

  /** Hidden container where steps are set up and checked on submit (deferValidationMode 'full'). */
  @ViewChild('offscreen', { read: ViewContainerRef, static: true }) offscreen!: ViewContainerRef;

  //#endregion

  //#region State

  /**
   * Index into the **full** steps array (not just visible).
   * Navigation helpers find the next/prev **visible** step around this index.
   */
  private index = 0;

  /** Currently mounted component ref (if any). */
  private currentRef: ComponentRef<WizardStepComponent> | null = null;

  /**
   * Runtime registry of visited step instances:
   *  - `comp` the last instantiated step component
   *  - `form` a persisted FormGroup (if the step is form-based)
   *  - `visited` whether this step has been visited before
   *  - `lastValidated` timestamp of last validation check
   */
  private registry = new Map<
    string,
    {
      comp: WizardStepComponent;
      form?: FormGroup;
      visited: boolean;
      lastValidated?: number;
      validationCache?: { valid: boolean; timestamp: number };
    }
  >();

  /** Set of step ids marked completed (UI hint only). */
  private completed = new Set<string>();

  /** Concurrency flag to serialize navigation and avoid double-click race conditions. */
  private navigating = false;

  /** Guards the async submit-time validation against double clicks. */
  private finishing = false;

  /** deferValidationMode 'full': true while all steps are being checked after the user clicked finish. */
  validatingSubmit = false;

  /** Set when the user clicks a step header during that check: the check stops and goes there. */
  private submitCheckCancelledTo: string | null = null;

  /** deferValidationMode 'full': steps set up out of sight while the last step is on screen. */
  private preparedSteps: PreparedSteps | null = null;

  /** Tracks HttpClient requests in flight (updated by the app's loading interceptor). */
  private readonly loadingState = inject(SpinnerService);
  private readonly toast = inject(ToastService);

  /** Navigation history for back button behavior. */
  private navigationHistory: string[] = [];

  /** p-steps / p-stepper header items (computed from visible steps). */
  primeItems: MenuItem[] = [];

  /** p-breadcrumb items (up to current). */
  breadcrumbItems: MenuItem[] = [];

  /** Active index among CURRENTLY VISIBLE steps (bind to p-steps / p-stepper). */
  primeActiveIndex = 0;

  /** Performance metrics for debugging. */
  private metrics = {
    navigationCount: 0,
    averageNavigationTime: 0,
    slowestNavigation: 0,
    validationCacheHits: 0,
  };

  //#endregion

  //#region Accessors & Stepper API (injected into steps)

  /** Read-only accessor used by config-time predicates/guards. */
  private accessor: StepAccessor = {
    has: (id) => this.registry.has(id),
    form: (id) => this.formFor(id),
    value: <T = unknown>(id: string) => (this.formFor(id)?.value as T) ?? null,
  };

  /**
   * Form of a step: the mounted one. With `deferValidation` steps can be skipped, so a
   * later step (e.g. the summary) may read one the user has not opened in this session;
   * in that mode fall back to the form declared in the step definition.
   */
  private formFor(id: string): FormGroup | null {
    const mounted = this.registry.get(id)?.form;
    if (mounted || !this.deferValidation) return mounted ?? null;
    return this.steps.find((s) => s.id === id)?.form ?? null;
  }

  /**
   * API injected into each step instance at render time.
   * - Delegates to this component's validated navigation methods.
   */
  private readonly api: StepperApi = {
    goTo: (idOrIndex) => this.goTo(idOrIndex),
    next: () => this.goNext(),
    prev: () => this.goPrev(),
    cancel: () => this.cancel(),
    complete: (id) => {
      const target = id ?? this.active()?.id;
      if (target) {
        this.completed.add(target);
        this.markStepVisited(target);
        // Trigger change detection to update UI
        this.cdr.markForCheck();
      }
    },
    hasStep: (id) => this.registry.has(id),
    formOf: (id) => this.accessor.form(id),
    valueOf: <T = unknown>(id: string) => this.accessor.value<T>(id),
    allValues: () => this.snapshot(),
    // Enhanced API methods
    isStepValid: (id) => this.isStepValidCached(id),
    getNavigationHistory: () => [...this.navigationHistory],
    canNavigateTo: (id) => this.canNavigateToStep(id),
    saveProgress: () => this.saveToLocalStorage(),
    loadProgress: () => this.loadFromLocalStorage(),
    getMetrics: () => ({ ...this.metrics }),
    invalidateCache: (id) => this.invalidateValidationCache(id),
  };

  //#endregion

  //#region Constructor

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) { }

  //#endregion

  //#region Lifecycle

  ngOnInit(): void {
    if (!this.steps?.length) throw new Error('config-stepper: `steps` is required.');

    // Validate step configuration
    this.validateStepConfiguration();

    // Clear any manually completed steps since we now use dynamic completion
    this.completed.clear();

    // Load saved progress if auto-save is enabled
    if (this.autoSaveKey) {
      this.loadFromLocalStorage();
    }

    // Resolve initial position respecting visibility + optional startAt input.
    const startIndex = this.resolveStartIndex(this.startAt);
    this.index = startIndex;

    // Initial mount
    void this.renderActive();

    // Build PrimeNG header/breadcrumb models
    this.rebuildPrimeModels();

    // deferValidationMode 'full': if the wizard starts on its last step, set the others up in the
    // background (after this change detection pass, since it creates components)
    void Promise.resolve().then(() => this.syncPreparedSteps());

    // Debug logging
    if (this.debug) {
      console.log('[ConfigStepper] Initialized with', {
        steps: this.steps.length,
        startIndex,
        linear: this.linear,
        autoSave: !!this.autoSaveKey,
      });
    }
  }

  //#endregion

  //#region Public wrappers (template-friendly)

  /** Go to the previous visible step (non-blocking). */
  public prev(): void {
    this.goPrev();
  }

  /** Go to the next visible step (validated). */
  public next(): void {
    this.goNext();
  }

  /** Go to a specific step by id or index (validated if moving forward). */
  public go(idOrIndex: string | number): void {
    void this.goTo(idOrIndex);
  }

  /** Cancel the wizard (calls custom onCancel handler if provided). */
  public async cancel(): Promise<void> {
    const current = this.active();

    // Emit cancel event
    this.cancelRequested.emit({ currentStep: current?.id ?? '' });

    // Call custom onCancel handler if provided
    if (this.onCancel) {
      await this.toVoid(this.onCancel(current?.id ?? ''));
    }
  }

  //#endregion

  //#region Navigation (core)

  /** Returns the current step definition from the full pipeline. */
  private active(): StepDefinition | undefined {
    return this.steps[this.index];
  }

  protected get isFinalStep(): boolean {
    return this.computeNextIndex() === null;
  }

  /** Compute the next visible index, honoring optional branching via `nextId(get)`; `null` if none. */
  private computeNextIndex(): number | null {
    const current = this.active();
    if (!current) return null;

    // 1) Branching via nextId(get)
    if (current.nextId) {
      const id = current.nextId(this.accessor);
      if (id) {
        const idx = this.steps.findIndex((s) => s.id === id);
        if (idx >= 0) {
          const visibleIdx = this.findNextVisibleFrom(idx - 1); // include idx if visible
          if (visibleIdx !== null && visibleIdx >= idx) return visibleIdx;
        }
      }
    }

    // 2) Fallback to the next visible step in sequence
    return this.findNextVisibleFrom(this.index);
  }

  /** Move forward to the next visible step or finish if none. */
  private async goNext(): Promise<void> {
    if (this.validatingSubmit) return;
    const current = this.active();
    const nextIndex = this.computeNextIndex();
    const nextStep = nextIndex !== null ? this.steps[nextIndex] : null;

    // deferValidationMode 'full': on finish, the earlier steps are checked first; the host's
    // beforeNext / onNext handlers run after that (see finishDeferredFull → hostAllowsFinish)
    if (nextIndex === null && this.usesFullDeferredValidation) {
      void this.finishDeferredFull();
      return;
    }

    if (!this.emitBeforeNext(current?.id ?? '', nextStep?.id ?? null)) return;

    // Call custom onNext handler if provided
    if (this.onNext) {
      const shouldProceed = await this.toBool(this.onNext(current?.id ?? '', nextStep?.id ?? null));
      if (!shouldProceed) return;
    }

    if (nextIndex === null) {
      this.finish(); // No next → finish
      return;
    }
    await this.goTo(nextIndex);
  }

  private emitBeforeNext(currentStep: string, nextStep: string | null): boolean {
    let prevented = false;
    this.beforeNext.emit({
      currentStep,
      nextStep,
      preventDefault: () => {
        prevented = true;
      },
    });
    return !prevented;
  }

  /** Move back to the previous visible step (non-blocking). */
  private async goPrev(): Promise<void> {
    if (this.validatingSubmit) return;
    const current = this.active();
    const prevIndex = this.findPrevVisibleFrom(this.index);
    const prevStep = prevIndex !== null ? this.steps[prevIndex] : null;

    // Emit beforePrev event with preventDefault capability
    let defaultPrevented = false;
    const preventDefault = () => {
      defaultPrevented = true;
    };

    this.beforePrev.emit({
      currentStep: current?.id ?? '',
      prevStep: prevStep?.id ?? null,
      preventDefault,
    });

    if (defaultPrevented) return;

    // Call custom onPrev handler if provided
    if (this.onPrev) {
      const shouldProceed = await this.toBool(this.onPrev(current?.id ?? '', prevStep?.id ?? null));
      if (!shouldProceed) return;
    }

    if (prevIndex !== null) await this.goTo(prevIndex, /*backward*/ true);
  }

  /**
   * Navigate to a specific step by index or id.
   * - Forward moves honor beforeForward, then validate form → beforeNext → canLeave → canEnter.
   * - Backward moves skip validation, but still run enter/leave hooks.
   */
  private async goTo(idOrIndex: string | number, backward = false): Promise<void> {
    if (this.navigating || this.validatingSubmit) return;
    this.navigating = true;

    try {
      // Resolve target index in the full pipeline
      const resolvedIndex =
        typeof idOrIndex === 'number'
          ? this.clampIndex(idOrIndex)
          : this.steps.findIndex((s) => s.id === idOrIndex);

      if (resolvedIndex < 0) return;

      // If target is not visible, jump to the next visible from target-1 (which includes target if visible)
      const targetIndex = this.findNextVisibleFrom(resolvedIndex - 1);
      if (targetIndex === null) return;

      // Determine direction and apply appropriate policies
      const forward = targetIndex > this.index;
      if (forward && !backward) {
        const current = this.steps[this.index];
        if (this.registry.get(current.id)?.comp?.beforeForward?.() === false) {
          this.navigationBlocked.emit({
            from: current.id,
            to: this.steps[targetIndex].id,
            reason: 'hook',
            details: 'beforeForward hook returned false',
          });
          return;
        }

        if (this.linear && !this.deferValidation) {
          const ok = await this.evaluateForwardPoliciesEnhanced(this.index, targetIndex);
          if (!ok) return;
        }
      }

      // Perform the actual transition
      await this.transitionToEnhanced(targetIndex);
    } finally {
      this.navigating = false;
    }
  }

  //#endregion

  //#region Forward policies (validation & guards)

  /**
   * Evaluate the complete forward policy chain when moving from `fromIndex` to `toIndex`.
   * Order:
   *  1) Validate current form if `requireValidForm` (mark/scroll per policy).
   *  2) Component `beforeNext?()` (form steps), else `isValid?()` for non-required-form steps.
   *  3) Config `canLeave(current)`.
   *  4) Config `canEnter(target)`.
   */
  private async evaluateForwardPolicies(fromIndex: number, toIndex: number): Promise<boolean> {
    const current = this.steps[fromIndex];
    const target = this.steps[toIndex];
    if (!current || !target) return false;

    // 1) Required form validity
    const require = current.requireValidForm ?? this.defaultRequireValidForm;
    if (require) {
      let form = this.registry.get(current.id)?.form;

      // If missing and the component can build one, try building now.
      if (!form) {
        const comp = this.registry.get(current.id)?.comp as FormWizardStepComponent | undefined;
        if (comp?.buildForm) {
          comp.form = comp.buildForm();
          this.registry.set(current.id, {
            comp: comp as unknown as WizardStepComponent,
            form: comp.form,
            visited: false,
          });
          form = comp.form;
        }
      }

      if (!form || !form.valid) {
        if (current.markAllOnInvalidNext ?? this.defaultMarkAllOnInvalidNext) {
          form?.markAllAsTouched();
          form?.updateValueAndValidity({ emitEvent: true });
        }
        this.revealInvalidStep(current, form ?? null);
        return false;
      }
    }

    // Grab component ref for hooks
    const comp = this.registry.get(current.id)?.comp;

    // 2) Component hook: prefer beforeNext() for form steps; else isValid() for non-required-form steps
    if (this.isFormStep(comp) && comp.beforeNext) {
      const ok = await this.toBool(comp.beforeNext());
      if (!ok) return false;
    } else if (!require && comp?.isValid) {
      const ok = await this.toBool(comp.isValid());
      if (!ok) return false;
    }

    // 3) Config guard: canLeave(current)
    if (current.canLeave) {
      const ok = await this.toBool(current.canLeave(this.accessor));
      if (!ok) return false;
    }

    // 4) Config guard: canEnter(target)
    if (target.canEnter) {
      const ok = await this.toBool(target.canEnter(this.accessor));
      if (!ok) return false;
    }

    return true;
  }

  //#endregion

  //#region Transition & hooks


  /** Perform the transition to `targetIndex`: run hooks, (re)mount, emit stepChange. */
  private async transitionTo(targetIndex: number): Promise<void> {
    const prev = this.active();
    const next = this.steps[targetIndex];

    if (!next) return;

    // Leave hook (fire-and-forget)
    if (prev?.onLeave) await this.toVoid(prev.onLeave(this.accessor));

    // Update index and (re)render
    this.index = targetIndex;
    await this.renderActive();

   // Enter hook (fire-and-forget)
    if (next?.onEnter) await this.toVoid(next.onEnter(this.accessor));

    // Notify host (fallback - should use enhanced version)
    this.stepChange.emit({ id: next.id, index: this.index, direction: 'forward' });

    // Keep PrimeNG headers in sync
    this.rebuildPrimeModels();
  }

  /** Creates the active step component instance and wires it to the registry + API. */
  private async renderActive(): Promise<void> {
    // Hidden step instances (deferValidationMode 'full') only live while the last step is on screen
    this.disposePreparedSteps();

    this.host.clear();
    this.currentRef?.destroy();
    this.currentRef = null;

    const step = this.firstVisibleFrom(this.index);
    if (!step) {
      // No visible steps at/after current index → finish
      this.finish();
      return;
    }

    // Create component
    const ref = this.host.createComponent(step.component as Type<WizardStepComponent>);
    if (step.form) {
      (ref.instance as any).form = step.form;
    }
    const comp = ref.instance as WizardStepComponent;
    this.currentRef = ref;

    // Inject private API into the child step instance
    (comp as any).stepper = this.api;

    // Ensure form persistence/hydration if step is form-based
    this.ensureFormPresence(step, comp);

    // Notify the instance that it is now shown
    comp.onShown?.();
  }

  //#endregion

  //#region Visibility helpers

  /** Returns true if `def` is visible under current accessor state, else false. */
  private isVisible(def: StepDefinition): boolean {
    return def.visible ? !!def.visible(this.accessor) : true;
  }

  /** Returns the first visible step at or after `startIndex`; `undefined` if none. */
  private firstVisibleFrom(startIndex: number): StepDefinition | undefined {
    for (let i = Math.max(0, startIndex); i < this.steps.length; i++) {
      if (this.isVisible(this.steps[i])) return this.steps[i];
    }
    return undefined;
  }

  /** Find next visible index strictly after `fromIndex`; returns null if not found. */
  private findNextVisibleFrom(fromIndex: number): number | null {
    for (let i = Math.max(0, fromIndex + 1); i < this.steps.length; i++) {
      if (this.isVisible(this.steps[i])) return i;
    }
    return null;
  }

  /** Find previous visible index strictly before `fromIndex`; returns null if not found. */
  private findPrevVisibleFrom(fromIndex: number): number | null {
    for (let i = Math.min(this.steps.length - 1, fromIndex - 1); i >= 0; i--) {
      if (this.isVisible(this.steps[i])) return i;
    }
    return null;
  }

  /** Clamp an index to the valid [0..steps.length-1] range. */
  private clampIndex(i: number): number {
    return Math.max(0, Math.min(i, this.steps.length - 1));
  }

  /** Resolve `startAt` into a concrete index, skipping to the first visible from there. */
  private resolveStartIndex(start?: number | string): number {
    if (typeof start === 'number') {
      const i = this.clampIndex(start);
      const next = this.findNextVisibleFrom(i - 1); // includes i if visible
      return next ?? this.findNextVisibleFrom(-1) ?? 0;
    }
    if (typeof start === 'string') {
      const i = this.steps.findIndex((s) => s.id === start);
      if (i >= 0) return this.findNextVisibleFrom(i - 1) ?? this.findNextVisibleFrom(-1) ?? 0;
    }
    return this.findNextVisibleFrom(-1) ?? 0;
  }

  //#endregion

  //#region PrimeNG header & breadcrumb model syncing

  /** True if definition is completed (predicate or explicit api.complete()). */
  private completedFor(def: StepDefinition): boolean {
    // Find the index of this step in the full steps array
    const stepIndex = this.steps.findIndex((s) => s.id === def.id);

    const hasCompletedPredicate = !!def.completed?.(this.accessor);
    const isManuallyCompleted = this.completed.has(def.id);
    // "Next" does not validate (deferred validation), so a passed step only counts when its form
    // (if it has one) is valid
    const isPassedAndValid =
      stepIndex >= 0 &&
      stepIndex < this.index &&
      !(this.formOfStep(stepIndex) && this.isStepFormInvalid(stepIndex));

    const result = hasCompletedPredicate || isManuallyCompleted || isPassedAndValid;

    // A step is completed if:
    // 1. It has a completed predicate that returns true, OR
    // 2. It's explicitly marked as completed via API, OR
    // 3. It's BEFORE the current active step and its form is valid (automatic completion)
    return result;
  }

  /** Rebuild header & breadcrumb models from current visibility, and compute the visible active index. */
  private rebuildPrimeModels(): void {
    const visible: Array<{ id: string; label: string; fullIndex: number }> = [];
    for (let i = 0; i < this.steps.length; i++) {
      const s = this.steps[i];
      if (this.isVisible(s)) visible.push({ id: s.id, label: s.label, fullIndex: i });
    }

    // Compute active index among visible steps
    const activeFullIndex = this.index;
    this.primeActiveIndex = Math.max(
      0,
      visible.findIndex((v) => v.fullIndex === activeFullIndex)
    );

    // Build header items (inject Prime hints: icon, badge, disabled, class)
    this.primeItems = visible.map((v, i) => {
      const def = this.steps[v.fullIndex];
      const ui = def.prime;
      const done = this.completedFor(def);
      const disabled = ui?.disabled ? !!ui.disabled(this.accessor) : false;

      // Build CSS classes for the step
      const cssClasses = [ui?.headerClass];
      if (done) {
        cssClasses.push('is-completed');
      }

      return {
        label: v.label,
        stepName: def.stepName,
        icon: done ? 'pi pi-check' : ui?.icon, // ← show ✓ when completed
        badge: done ? undefined : (ui?.badge as any), // ← hide numeric badge when done
        disabled,
        styleClass: cssClasses.filter(Boolean).join(' '),
        command: () => this.onHeaderRequest(i),
      } as MenuItem;
    });

    // Build breadcrumb items (up to active)
    this.breadcrumbItems = this.primeItems.slice(0, this.primeActiveIndex + 1);

    // Transitions finish asynchronously; make sure the OnPush header picks them up.
    this.cdr.markForCheck();
  }

  protected isPrimeHeaderLinear(): boolean {
    return (
      this.linear &&
      !this.deferValidation &&
      (!this.headerClickable || !this.currentRef?.instance.beforeForward)
    );
  }

  /** Header click from p-steps / p-stepper → request navigation via validated API. */
  onHeaderRequest(visibleIndex: number, primeStepper?: Stepper): void {
    if (!this.headerClickable) return;

    // Respect dynamic disabled() from Prime hints
    if (this.isHeaderDisabled(visibleIndex)) return;

    const visibleIds: string[] = [];
    for (let i = 0; i < this.steps.length; i++) {
      if (this.isVisible(this.steps[i])) visibleIds.push(this.steps[i].id);
    }
    const id = visibleIds[visibleIndex];
    if (!id) return;

    // deferValidationMode 'full': a header click during the submit check cancels it and goes there
    if (this.validatingSubmit) {
      this.submitCheckCancelledTo = id;
      return;
    }
    if (
      this.runBeforeNextOnHeaderClick &&
      visibleIndex > this.primeActiveIndex &&
      !this.emitBeforeNext(this.active()?.id ?? '', id)
    ) {
      primeStepper?.updateValue(this.primeActiveIndex + 1);
      return;
    }
    if (this.currentRef?.instance.beforeForward) {
      primeStepper?.updateValue(this.primeActiveIndex + 1);
    }
    this.go(id);
  }

  /** Optional helper: completed state for custom templates (e.g., checkmarks). */
  public isStepCompleted(visibleIndex: number): boolean {
    const def = this.getVisibleDefAt(visibleIndex);
    return !!def?.completed?.(this.accessor);
  }

  /** Optional helper: header CSS class for <p-step> in p-stepper mode. */
  public headerClassFor(visibleIndex: number): string | undefined {
    const def = this.getVisibleDefAt(visibleIndex);
    if (!def) return undefined;

    const cssClasses = [def.prime?.headerClass];
    const done = this.completedFor(def);
    if (done) {
      cssClasses.push('is-completed');
    }

    return cssClasses.filter(Boolean).join(' ') || undefined;
  }

  /** Optional helper: panel CSS class for <p-step-panel> in p-stepper mode. */
  public panelClassFor(visibleIndex: number): string | undefined {
    return this.getVisibleDefAt(visibleIndex)?.prime?.panelClass;
  }

  /** Optional helper: dynamic disabled for header click. */
  private isHeaderDisabled(visibleIndex: number): boolean {
    const ui = this.getVisibleDefAt(visibleIndex)?.prime;
    return ui?.disabled ? !!ui.disabled(this.accessor) : false;
  }

  /** Utility: get visible StepDefinition at index. */
  private getVisibleDefAt(visibleIndex: number): StepDefinition | undefined {
    let count = -1;
    for (let i = 0; i < this.steps.length; i++) {
      if (this.isVisible(this.steps[i])) {
        count++;
        if (count === visibleIndex) return this.steps[i];
      }
    }
    return undefined;
  }

  //#endregion

  //#region Form persistence & hydration

  /**
   * Ensure a persistent `FormGroup` exists for a form-based step and attach it to the instance.
   * - If a form was seen before, reuse it (values survive navigation).
   * - Else, if instance can `buildForm()`, call and persist.
   * - Else, if instance already has `form`, persist it.
   */
  private ensureFormPresence(def: StepDefinition, instance: WizardStepComponent): void {
    if (!this.isFormStep(instance)) {
      this.registry.set(def.id, { comp: instance, visited: false });
      return;
    }

    const id = def.id;

    // Priority 1: Use persisted form if it exists (for navigation back/forth)
    const persisted = this.registry.get(id)?.form;
    if (persisted) {
      instance.form = persisted;
      this.registry.set(id, { comp: instance, form: persisted, visited: false });
      return;
    }

    // Priority 2: Use form from step definition if provided
    if (def.form instanceof FormGroup) {
      instance.form = def.form;
      this.registry.set(id, { comp: instance, form: def.form, visited: false });
      return;
    }

    // Priority 2.5: Use model's buildForm method if provided
    if (def.model && typeof def.model.buildForm === 'function') {
      const modelFormConfig = def.model.buildForm();
      const modelForm = this.fb.group(modelFormConfig);
      instance.form = modelForm;
      this.registry.set(id, { comp: instance, form: modelForm, visited: false });
      return;
    }

    // Priority 3: Use component's buildForm method
    if (instance.buildForm) {
      const built = instance.buildForm();
      instance.form = built;
      this.registry.set(id, { comp: instance, form: built, visited: false });
      return;
    }

    // Priority 4: Use existing form on component instance
    if (instance.form instanceof FormGroup) {
      this.registry.set(id, { comp: instance, form: instance.form, visited: false });
      return;
    }

    // No form provided (allowed unless requireValidForm is true)
    this.registry.set(id, { comp: instance, visited: false });
  }

  //#endregion

  //#region Finish & payload

  /** Finish the wizard if there is no next visible step; ensures required forms among visible steps. */
  private finish(): void {
    if (this.deferValidation) {
      void (this.usesFullDeferredValidation ? this.finishDeferredFull() : this.finishDeferred());
      return;
    }

    if (this.linear) {
      for (let i = 0; i < this.steps.length; i++) {
        const def = this.steps[i];
        if (!this.isVisible(def)) continue;

        const require = def.requireValidForm ?? this.defaultRequireValidForm;
        if (!require) continue;

        const form = this.registry.get(def.id)?.form;
        if (!form || !form.valid) {
          // same reporting policy as forward navigation, otherwise finish() blocks silently
          if (def.markAllOnInvalidNext ?? this.defaultMarkAllOnInvalidNext) {
            form?.markAllAsTouched();
            form?.updateValueAndValidity({ emitEvent: true });
          }
          if (def.scrollToFirstError ?? this.defaultScrollToFirstError) {
            this.scrollFirstInvalidControl(form ?? null);
          }
          void this.goTo(i);
          return;
        }
      }
    }

    this.completeFinish();
  }

  /**
   * Submit path for `deferValidation`: nothing was checked while navigating, so check
   * every visible step now and send the user to the first one that fails.
   */
  private async finishDeferred(): Promise<void> {
    if (this.finishing) return;
    this.finishing = true;

    try {
      const failing = await this.findFirstFailingStep();
      if (failing === null) {
        this.completeFinish();
        return;
      }

      const def = this.steps[failing];
      const form = this.formFor(def.id);
      if (def.markAllOnInvalidNext ?? this.defaultMarkAllOnInvalidNext) {
        form?.markAllAsTouched();
        form?.updateValueAndValidity({ emitEvent: true });
      }

      const from = this.active()?.id ?? '';
      if (failing !== this.index) await this.goTo(failing);

      this.navigationBlocked.emit({
        from,
        to: def.id,
        reason: 'validation',
        details: 'Step failed validation on submit',
      });

      if (def.scrollToFirstError ?? this.defaultScrollToFirstError) {
        // Wait for the target step to render before looking for the invalid control.
        setTimeout(() => this.scrollFirstInvalidControl(form));
      }
      this.cdr.markForCheck();
    } finally {
      this.finishing = false;
    }
  }

  /**
   * Index of the first visible step that fails the forward policy (required form
   * validity, then the component's `beforeNext` / `isValid` hook); `null` if all pass.
   * The final step is only checked for form validity, as in linear mode.
   */
  private async findFirstFailingStep(): Promise<number | null> {
    const lastVisible = this.findPrevVisibleFrom(this.steps.length);

    for (let i = 0; i < this.steps.length; i++) {
      const def = this.steps[i];
      if (!this.isVisible(def)) continue;

      const require = def.requireValidForm ?? this.defaultRequireValidForm;
      const form = this.formFor(def.id);
      if (require && (!form || !form.valid)) return i;

      if (i === lastVisible) continue;

      const comp = this.registry.get(def.id)?.comp;
      if (!comp) {
        // Never opened in this session: its hook cannot run without an instance, so
        // the user has to pass through the step once before submitting.
        if (typeof def.component.prototype?.beforeNext === 'function') return i;
        continue;
      }

      // Hooks run on the last mounted instance; they read the persisted form plus
      // whatever the step had loaded when the user left it.
      if (this.isFormStep(comp) && comp.beforeNext) {
        if (!(await this.toBool(comp.beforeNext()))) return i;
      } else if (!require && comp.isValid) {
        if (!(await this.toBool(comp.isValid()))) return i;
      }
    }

    return null;
  }

  /** Emit the final payload (or save step models) once validation has passed. */
  private completeFinish(): void {
    const data = this.snapshot();

    // Check if any steps have models that need saving
    const stepsWithModels = this.steps.filter(
      (step) => step.model && typeof step.model.save === 'function'
    );

    if (stepsWithModels.length > 0) {
      // Handle model-driven steps
      this.saveStepModels(stepsWithModels, data);
    } else {
      // Traditional mode - just emit the form data
      this.submit.emit(data);
    }
  }

  /** Save models for steps that have them */
  private saveStepModels(stepsWithModels: StepDefinition[], data: Record<string, unknown>): void {
    // Update each model with its corresponding form data
    stepsWithModels.forEach((step) => {
      if (step.model && data[step.id]) {
        Object.assign(step.model, data[step.id]);
      }
    });

    // For now, save the first model (you could enhance this to save all models)
    const primaryModel = stepsWithModels[0].model!;

    primaryModel.save().subscribe({
      next: (result: any) => {
        console.log('Step models saved successfully:', result);
        // Clear auto-save data on successful save
        if (this.autoSaveKey) {
          localStorage.removeItem(this.autoSaveKey);
        }
        // Emit the result instead of raw form data
        this.submit.emit(result);
      },
      error: (error: any) => {
        console.error('Step model save failed:', error);
        // Still emit the form data so parent can handle the error
        this.submit.emit(data);
      },
    });
  }

  /** Collect a shallow snapshot of all persisted form values keyed by step id. */
  private snapshot(): Record<string, unknown> {
    const data: Record<string, unknown> = {};
    for (const [id, rec] of this.registry.entries()) {
      if (rec.form) data[id] = rec.form.getRawValue();
    }
    return data;
  }

  //#endregion

  //#region Utilities

  /** Type guard: does the instance look like a form-based step? */
  private isFormStep(x: any): x is FormWizardStepComponent {
    return !!x && (x.form instanceof FormGroup || typeof x.buildForm === 'function');
  }

  /**
   * Report invalid forms consistently, then let the step reveal its section/field
   * (`onInvalidNext`), or scroll to the first invalid control.
   */
  private revealInvalidStep(def: StepDefinition, form: FormGroup | null): void {
    this.toast.show('warn', 'COMMON.COMPLETE_REQUIRED_FIELDS');
    const comp = this.registry.get(def.id)?.comp;
    if (this.isFormStep(comp) && comp.onInvalidNext) {
      comp.onInvalidNext();
      return;
    }
    if (def.scrollToFirstError ?? this.defaultScrollToFirstError) {
      this.scrollFirstInvalidControl(form);
    }
  }

  /**
   * Scroll the first invalid control into view (if any). Safe no-op when `form` is null.
   * Strategy:
   *  - Try to locate the first invalid leaf control by walking the form tree.
   *  - Query DOM by `formControlName` as a heuristic; fallback to a generic `.ng-invalid`.
   */
  private scrollFirstInvalidControl(form: FormGroup | null): void {
    if (!form) return;

    // Find first invalid control name (BFS)
    const queue: AbstractControl[] = [form];
    let invalidName: string | null = null;

    while (queue.length && !invalidName) {
      const current = queue.shift()!;
      if (current instanceof FormGroup) {
        for (const [name, ctrl] of Object.entries(current.controls)) {
          if (ctrl instanceof FormGroup || ctrl instanceof FormArray) {
            queue.push(ctrl);
          } else if (ctrl.invalid) {
            invalidName = name;
            break;
          }
        }
      } else if (current instanceof FormArray) {
        current.controls.forEach((c) => queue.push(c));
      }
    }

    // Prefer specific control; fallback to any invalid element under current host
    const hostEl =
      (this.currentRef?.location?.nativeElement as HTMLElement | undefined) ?? document.body;

    const target =
      (invalidName &&
        hostEl.querySelector(
          `[formcontrolname="${invalidName}"], [formControlName="${invalidName}"]`
        )) ||
      hostEl.querySelector('.ng-invalid');

    if (target && 'scrollIntoView' in target) {
      (target as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      try {
        (target as HTMLElement).focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    }
  }

  /** Normalize boolean-like results (boolean | Promise<boolean> | Observable<boolean>). */
  private async toBool(v: any): Promise<boolean> {
    if (v instanceof Promise) return !!(await v);
    if (v?.subscribe) {
      return await new Promise<boolean>((res) => v.subscribe((x: boolean) => res(!!x)));
    }
    return !!v;
  }

  /** Normalize void-like results (void | Promise<void> | Observable<void>). */
  private async toVoid(v: any): Promise<void> {
    if (!v) return;
    if (v instanceof Promise) return await v;
    if (v?.subscribe) {
      await new Promise<void>((res) => v.subscribe(() => res()));
    }
  }

  //#endregion

  //#region Enhanced Features

  /** Validate step configuration at initialization. */
  private validateStepConfiguration(): void {
    const ids = new Set<string>();
    const duplicates: string[] = [];

    for (const step of this.steps) {
      if (ids.has(step.id)) {
        duplicates.push(step.id);
      }
      ids.add(step.id);

      // Validate nextId references
      if (step.nextId) {
        // We can't validate the nextId function result here since it depends on runtime state
        // But we can ensure it's a function
        if (typeof step.nextId !== 'function') {
          throw new Error(`config-stepper: nextId for step '${step.id}' must be a function`);
        }
      }
    }

    if (duplicates.length > 0) {
      throw new Error(`config-stepper: Duplicate step IDs found: ${duplicates.join(', ')}`);
    }
  }

  /** Mark a step as visited and update navigation history. */
  private markStepVisited(stepId: string): void {
    const record = this.registry.get(stepId);
    if (record) {
      record.visited = true;
      if (!this.navigationHistory.includes(stepId)) {
        this.navigationHistory.push(stepId);
      }
    }
  }

  /** Check if navigation to a specific step is allowed. */
  private async canNavigateToStep(stepId: string): Promise<boolean> {
    const targetIndex = this.steps.findIndex((s) => s.id === stepId);
    if (targetIndex < 0) return false;

    const targetStep = this.steps[targetIndex];
    if (!this.isVisible(targetStep)) return false;

    // If moving forward in linear mode, check policies
    if (this.linear && !this.deferValidation && targetIndex > this.index) {
      return await this.evaluateForwardPoliciesEnhanced(this.index, targetIndex);
    }

    return true;
  }

  /** Get cached validation result or compute new one. */
  private async isStepValidCached(stepId: string): Promise<boolean> {
    const record = this.registry.get(stepId);
    if (!record) return false;

    const step = this.steps.find((s) => s.id === stepId);
    if (!step) return false;

    // Check cache validity (5 seconds)
    const now = Date.now();
    if (record.validationCache && now - record.validationCache.timestamp < 5000) {
      this.metrics.validationCacheHits++;
      return record.validationCache.valid;
    }

    // Compute validation
    let isValid = true;

    if (step.requireValidForm ?? this.defaultRequireValidForm) {
      isValid = record.form?.valid ?? false;
    }

    if (isValid && record.comp?.isValid) {
      isValid = await this.toBool(record.comp.isValid());
    }

    // Cache result
    record.validationCache = { valid: isValid, timestamp: now };
    return isValid;
  }

  /** Invalidate validation cache for a step. */
  private invalidateValidationCache(stepId?: string): void {
    if (stepId) {
      const record = this.registry.get(stepId);
      if (record) {
        delete record.validationCache;
      }
    } else {
      // Invalidate all caches
      for (const record of this.registry.values()) {
        delete record.validationCache;
      }
    }
  }

  /** Save current progress to localStorage. */
  private saveToLocalStorage(): void {
    if (!this.autoSaveKey) return;

    try {
      const data = {
        currentStep: this.active()?.id,
        formData: this.snapshot(),
        navigationHistory: this.navigationHistory,
        // Note: We don't save 'completed' anymore since it's now dynamic based on current step
        timestamp: Date.now(),
      };

      localStorage.setItem(this.autoSaveKey, JSON.stringify(data));

      const currentStep = this.active();
      if (currentStep) {
        this.autoSaved.emit({
          stepId: currentStep.id,
          data: this.registry.get(currentStep.id)?.form?.value,
        });
      }

      if (this.debug) {
        console.log('[ConfigStepper] Progress saved to localStorage', data);
      }
    } catch (error) {
      console.warn('[ConfigStepper] Failed to save progress:', error);
    }
  }

  /** Load progress from localStorage. */
  private loadFromLocalStorage(): boolean {
    if (!this.autoSaveKey) return false;

    try {
      const saved = localStorage.getItem(this.autoSaveKey);
      if (!saved) return false;

      const data = JSON.parse(saved);

      // Restore navigation history
      this.navigationHistory = data.navigationHistory || [];

      // Note: We don't restore 'completed' anymore since it's now dynamic based on current step
      // The completed state will be calculated automatically in completedFor() method

      // Note: Form data restoration happens during step rendering
      // when we check for persisted forms in ensureFormPresence

      if (this.debug) {
        console.log('[ConfigStepper] Progress loaded from localStorage', data);
      }

      return true;
    } catch (error) {
      console.warn('[ConfigStepper] Failed to load progress:', error);
      return false;
    }
  }

  /** Enhanced transition with metrics and error handling. */
  private async transitionToEnhanced(targetIndex: number): Promise<void> {
    const startTime = performance.now();
    const prev = this.active();
    const next = this.steps[targetIndex];

    if (!next) return;

    try {
      // Leave hook with timeout
      if (prev?.onLeave) {
        await Promise.race([
          this.toVoid(prev.onLeave(this.accessor)),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Leave hook timeout')), this.asyncTimeout)
          ),
        ]);
      }

      // Update index and (re)render
      const previousIndex = this.index;
      this.index = targetIndex;
      await this.renderActive();

      // Mark as visited and update history
      this.markStepVisited(next.id);

      // Enter hook with timeout
      if (next?.onEnter) {
        await Promise.race([
          this.toVoid(next.onEnter(this.accessor)),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Enter hook timeout')), this.asyncTimeout)
          ),
        ]);
      }

      // Auto-save if enabled
      if (this.autoSaveKey) {
        this.saveToLocalStorage();
      }

      // Update metrics
      const duration = performance.now() - startTime;
      this.metrics.navigationCount++;
      this.metrics.averageNavigationTime =
        (this.metrics.averageNavigationTime * (this.metrics.navigationCount - 1) + duration) /
        this.metrics.navigationCount;
      this.metrics.slowestNavigation = Math.max(this.metrics.slowestNavigation, duration);

      // Notify host with direction
      const direction = targetIndex > previousIndex ? 'forward' : 'backward';
      this.stepChange.emit({ id: next.id, index: this.index, direction });

      // Keep PrimeNG headers in sync
      this.rebuildPrimeModels();

      // deferValidationMode 'full': on the last step, set the other steps up in the background
      this.syncPreparedSteps();

      if (this.debug) {
      }
    } catch (error) {
      // Restore previous state on error
      this.index = prev ? this.steps.findIndex((s) => s.id === prev.id) : 0;

      const navigationError = error instanceof Error ? error : new Error(String(error));
      this.navigationError.emit({
        step: next.id,
        error: navigationError,
        phase: 'hook',
      });

      if (this.debug) {
        console.error('[ConfigStepper] Navigation failed:', error);
      }

      throw error;
    }
  }

  /** Enhanced forward policy evaluation with better error reporting. */
  private async evaluateForwardPoliciesEnhanced(
    fromIndex: number,
    toIndex: number
  ): Promise<boolean> {
    const current = this.steps[fromIndex];
    const target = this.steps[toIndex];
    if (!current || !target) return false;

    try {
      // 1) Required form validity
      const require = current.requireValidForm ?? this.defaultRequireValidForm;
      if (require) {
        let form = this.registry.get(current.id)?.form;

        if (!form) {
          const comp = this.registry.get(current.id)?.comp as FormWizardStepComponent | undefined;
          if (comp?.buildForm) {
            comp.form = comp.buildForm();
            this.registry.set(current.id, {
              comp: comp as unknown as WizardStepComponent,
              form: comp.form,
              visited: false,
            });
            form = comp.form;
          }
        }

        if (!form || !form.valid) {
          if (current.markAllOnInvalidNext ?? this.defaultMarkAllOnInvalidNext) {
            form?.markAllAsTouched();
            form?.updateValueAndValidity({ emitEvent: true });
          }
          this.revealInvalidStep(current, form ?? null);

          // Log only invalid form fields
          const invalidFields: Record<string, any> = {};
          if (form) {
            Object.keys(form.controls).forEach((key) => {
              const control = form.get(key);
              if (control && control.invalid) {
                invalidFields[key] = {
                  value: control.value,
                  errors: control.errors,
                  touched: control.touched,
                  dirty: control.dirty,
                };
              }
            });
          }
          console.log('Form validation failed - Invalid fields:', invalidFields);

          this.navigationBlocked.emit({
            from: current.id,
            to: target.id,
            reason: 'validation',
            details: 'Form validation failed',
          });

          return false;
        }
      }

      // 2) Component hooks with timeout
      const comp = this.registry.get(current.id)?.comp;

      if (this.isFormStep(comp) && comp.beforeNext) {
        const result = await Promise.race([
          this.toBool(comp.beforeNext()),
          new Promise<boolean>((_, reject) =>
            setTimeout(() => reject(new Error('beforeNext timeout')), this.asyncTimeout)
          ),
        ]);

        if (!result) {
          this.navigationBlocked.emit({
            from: current.id,
            to: target.id,
            reason: 'hook',
            details: 'beforeNext hook returned false',
          });
          return false;
        }
      } else if (!require && comp?.isValid) {
        const result = await Promise.race([
          this.toBool(comp.isValid()),
          new Promise<boolean>((_, reject) =>
            setTimeout(() => reject(new Error('isValid timeout')), this.asyncTimeout)
          ),
        ]);

        if (!result) {
          this.navigationBlocked.emit({
            from: current.id,
            to: target.id,
            reason: 'validation',
            details: 'Component isValid returned false',
          });
          return false;
        }
      }

      // 3) Config guards with timeout
      if (current.canLeave) {
        const result = await Promise.race([
          this.toBool(current.canLeave(this.accessor)),
          new Promise<boolean>((_, reject) =>
            setTimeout(() => reject(new Error('canLeave timeout')), this.asyncTimeout)
          ),
        ]);

        if (!result) {
          this.navigationBlocked.emit({
            from: current.id,
            to: target.id,
            reason: 'guard',
            details: 'canLeave guard returned false',
          });
          return false;
        }
      }

      if (target.canEnter) {
        const result = await Promise.race([
          this.toBool(target.canEnter(this.accessor)),
          new Promise<boolean>((_, reject) =>
            setTimeout(() => reject(new Error('canEnter timeout')), this.asyncTimeout)
          ),
        ]);

        if (!result) {
          this.navigationBlocked.emit({
            from: current.id,
            to: target.id,
            reason: 'guard',
            details: 'canEnter guard returned false',
          });
          return false;
        }
      }

      return true;
    } catch (error) {
      const navigationError = error instanceof Error ? error : new Error(String(error));
      this.navigationError.emit({
        step: current.id,
        error: navigationError,
        phase: 'validation',
      });

      if (this.debug) {
        console.error('[ConfigStepper] Policy evaluation failed:', error);
      }

      return false;
    }
  }

  //#endregion

  //#region Deferred validation — 'full' mode (deferValidationMode)

  /** True when validation is deferred to submit and the 'full' behavior is selected. */
  private get usesFullDeferredValidation(): boolean {
    return this.deferValidation && this.deferValidationMode === 'full';
  }

  /**
   * Validate every step, then emit submit or take the user to the first problem.
   *
   * A step's form is only reliable once the step has set itself up: several steps switch their
   * required fields in ngOnInit / after loading lookups (e.g. the venue step makes the permanent or
   * the temporary venue fields required depending on the saved category). Steps the user skipped
   * (header jump, copy, draft) were never set up, so every step is first set up out of sight in a
   * hidden container, then forms and step rules are checked. The user stays on the current step and
   * is only moved if something is really wrong.
   */
  private async finishDeferredFull(): Promise<void> {
    if (this.validatingSubmit || this.navigating) return;
    this.submitCheckCancelledTo = null;
    this.setValidatingSubmit(true);

    const fromId = this.active()?.id ?? '';
    const finishIndex = this.index; // finish is requested from the last visible step
    let outcome: SubmitCheckOutcome = { kind: 'error' };
    try {
      outcome = await this.checkAllStepsOffscreen();
    } catch (error) {
      if (this.debug) console.error('[ConfigStepper] Submit validation failed:', error);
    } finally {
      // The hidden steps are kept while the user stays on this step (e.g. cancels the confirmation
      // and clicks finish again); they are destroyed when another step is rendered
      this.setValidatingSubmit(false);
    }

    // The host's own finish handlers (beforeNext / onNext, e.g. a terms check with its own dialog on
    // the last step) run only once every earlier step passed, so problems are reported in step order
    const earlierStepsPassed =
      outcome.kind === 'submit' ||
      (outcome.kind === 'invalid-form' && outcome.invalid[0] === finishIndex);
    if (earlierStepsPassed && !(await this.hostAllowsFinish())) {
      this.submitCheckCancelledTo = null;
      return;
    }

    switch (outcome.kind) {
      case 'submit':
        this.completeFinish();
        break;
      case 'invalid-form':
        await this.goToFirstInvalidStep(outcome.invalid, fromId);
        break;
      case 'invalid-rule':
        // Errors of the invalid steps after this one show when the user gets to them
        outcome.invalid.forEach((i) => this.formOfStep(i)?.markAllAsTouched());
        // The step's own dialog (already open) explains the problem; show that step behind it
        await this.navigateDirect(outcome.index);
        this.emitSubmitBlocked(fromId, outcome.index, 'hook', 'Step rules failed');
        (this.currentRef?.location?.nativeElement as HTMLElement | undefined)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        break;
      case 'cancelled': {
        const target = this.steps.findIndex((s) => s.id === this.submitCheckCancelledTo);
        if (target >= 0) await this.navigateDirect(target);
        break;
      }
    }
    this.submitCheckCancelledTo = null;
  }

  /**
   * Runs the host's own finish handlers: the `beforeNext` output (with `nextStep: null`, can call
   * `preventDefault()`) and the `onNext` input. In linear mode these run before `finish()`; in
   * deferValidationMode 'full' they run after the earlier steps were checked (see finishDeferredFull).
   */
  private async hostAllowsFinish(): Promise<boolean> {
    const currentId = this.active()?.id ?? '';
    if (!this.emitBeforeNext(currentId, null)) return false;

    if (this.onNext) return await this.toBool(this.onNext(currentId, null));
    return true;
  }

  /**
   * 1. Set up every step except the one on screen in the hidden container and wait for their data.
   * 2. Go through the steps in order and stop at the first problem: the step's form is invalid, or its
   *    own rules fail (beforeNext / isValid / canLeave, with their dialogs, exactly like pressing Next
   *    on that step). The last step's hook is excluded, as it never runs on finish in linear mode either.
   * 3. Check all forms again (rules can patch other steps' forms).
   */
  private async checkAllStepsOffscreen(): Promise<SubmitCheckOutcome> {
    const visible = this.visibleIndexes();
    if (!visible.length) return { kind: 'submit' };
    const lastIndex = visible[visible.length - 1];
    const cancelled = () => this.submitCheckCancelledTo !== null;

    // Usually already set up (and loaded) since the last step opened, so this resolves at once
    const prepared = this.prepareStepsOffscreen();
    await prepared.ready;
    if (cancelled()) return { kind: 'cancelled' };

    const instances = new Map(prepared.instances);
    if (this.currentRef) instances.set(this.index, this.currentRef.instance);

    // Problems are reported in step order. For each step: an invalid form stops there; otherwise the
    // step's own rule runs (rules assume a valid form) and a failure stops there. So a failed rule on
    // step 7 is reported before invalid fields on step 9.
    const invalidForms = () => visible.filter((i) => this.isStepFormInvalid(i));
    for (const i of visible) {
      if (this.isStepFormInvalid(i)) return { kind: 'invalid-form', invalid: invalidForms() };
      if (i === lastIndex) break;
      if (!(await this.runStepRules(i, instances.get(i)))) {
        return { kind: 'invalid-rule', index: i, invalid: invalidForms() };
      }
      if (cancelled()) return { kind: 'cancelled' };
    }

    // Rules can patch other steps' forms; make sure nothing became invalid
    const invalidAfterRules = invalidForms();
    if (invalidAfterRules.length) return { kind: 'invalid-form', invalid: invalidAfterRules };

    return { kind: 'submit' };
  }

  /**
   * Sets up every step except the one on screen in the hidden container (or reuses the set made for
   * the current step). `ready` resolves when their data has loaded.
   *
   * Called as soon as the last step opens (see `syncPreparedSteps`), so the requests the steps make
   * when they set up happen while the user reads the last step, not after clicking finish. While the
   * user stays on the last step no other step's form can change, so the set stays valid; it is dropped
   * whenever another step is rendered (see `renderActive`).
   */
  private prepareStepsOffscreen(): PreparedSteps {
    if (this.preparedSteps?.forIndex === this.index) return this.preparedSteps;
    this.disposePreparedSteps();

    const instances = new Map<number, WizardStepComponent>();
    const refs: ComponentRef<WizardStepComponent>[] = [];
    for (const i of this.visibleIndexes()) {
      if (i === this.index) continue;
      const ref = this.createOffscreenStep(i);
      if (ref) {
        refs.push(ref);
        instances.set(i, ref.instance);
      }
    }

    const prepared: PreparedSteps = {
      forIndex: this.index,
      instances,
      ready: this.waitForStepsToLoad(refs, this.asyncTimeout).catch(() => undefined),
    };
    this.preparedSteps = prepared;
    return prepared;
  }

  /** Destroys the hidden step instances, if any. */
  private disposePreparedSteps(): void {
    if (!this.preparedSteps) return;
    this.preparedSteps = null;
    this.offscreen.clear();
  }

  /** deferValidationMode 'full': when the last step is on screen, set the other steps up in the background. */
  private syncPreparedSteps(): void {
    if (!this.usesFullDeferredValidation) return;
    const visible = this.visibleIndexes();
    if (visible.length > 1 && this.index === visible[visible.length - 1]) {
      this.prepareStepsOffscreen();
    }
  }

  /** Creates a step in the hidden container, wired like a visible step (same form, same stepper API). */
  private createOffscreenStep(index: number): ComponentRef<WizardStepComponent> | null {
    const def = this.steps[index];
    const form = this.formFor(def.id);
    if (!form) return null; // nothing to set up or validate

    const ref = this.offscreen.createComponent(def.component as Type<WizardStepComponent>);
    (ref.instance as any).form = form;
    (ref.instance as any).stepper = this.api;
    ref.changeDetectorRef.detectChanges(); // runs ngOnInit
    ref.instance.onShown?.();
    return ref;
  }

  /**
   * Waits until the hidden steps finished setting up: their lookups decide which fields are required
   * (e.g. the venue step's location categories) and select boxes restore their values after loading
   * their options. Done when no HttpClient request is in flight on two checks in a row (a response can
   * start the next request), capped by `capMs`.
   *
   * "In flight" comes from the app's `SpinnerService`, which the loading interceptor updates for every
   * HttpClient request. Angular's own signals cannot be used here: `HttpClient` uses `fetch` outside
   * Angular's zone (`withFetch()`), and the app's SignalR notifications keep timers pending, so
   * `ApplicationRef.whenStable()` / `PendingTasks` never report "idle".
   */
  private async waitForStepsToLoad(
    refs: ComponentRef<WizardStepComponent>[],
    capMs: number
  ): Promise<void> {
    const deadline = Date.now() + capMs;
    const tick = () => new Promise((resolve) => setTimeout(resolve));
    const detect = () => refs.forEach((r) => r.changeDetectorRef.detectChanges());

    // One tick first: some steps finish their setup in a setTimeout (e.g. the date step)
    await tick();
    detect();

    let idleChecks = 0;
    while (idleChecks < 2 && Date.now() < deadline) {
      if (this.isLoadingData()) {
        idleChecks = 0;
        await this.waitUntilDataLoaded(deadline - Date.now());
      } else {
        idleChecks++;
      }
      await tick();
      detect();
    }
  }

  private isLoadingData(): boolean {
    let loading = false;
    this.loadingState.loading$.pipe(take(1)).subscribe((value) => (loading = value));
    return loading;
  }

  private waitUntilDataLoaded(maxMs: number): Promise<void> {
    return new Promise<void>((resolve) => {
      let subscription: Subscription | undefined;
      const timer = setTimeout(() => {
        subscription?.unsubscribe();
        resolve();
      }, Math.max(0, maxMs));
      subscription = this.loadingState.loading$
        .pipe(
          filter((loading) => !loading),
          take(1)
        )
        .subscribe(() => {
          clearTimeout(timer);
          resolve();
        });
    });
  }

  /** Goes to a step without running any hook or rule. */
  private async navigateDirect(index: number): Promise<void> {
    if (index === this.index) return;
    this.navigating = true;
    try {
      await this.transitionToEnhanced(index);
    } finally {
      this.navigating = false;
    }
  }

  /**
   * Shows errors on every invalid input of every step, then goes directly to the first invalid step and
   * focuses its first invalid input. Messages of the other steps render when they are shown.
   */
  private async goToFirstInvalidStep(invalid: number[], fromId: string): Promise<void> {
    // Same kind of log as "Form validation failed - Invalid fields" in linear mode
    console.warn('[ConfigStepper] Send stopped, invalid fields:', this.describeInvalidFields(invalid));

    invalid.forEach((i) => this.formOfStep(i)?.markAllAsTouched());
    this.currentRef?.changeDetectorRef.markForCheck();

    await this.navigateDirect(invalid[0]);
    this.cdr.detectChanges();

    this.emitSubmitBlocked(
      fromId,
      invalid[0],
      'validation',
      `Invalid steps: ${invalid.map((i) => this.steps[i].id).join(', ')}`
    );
    await this.focusFirstInvalidControl();
  }

  /** `{ stepId: { controlPath: { value, errors } } }` for every invalid leaf control of the given steps. */
  private describeInvalidFields(indexes: number[]): Record<string, Record<string, unknown>> {
    const result: Record<string, Record<string, unknown>> = {};
    const walk = (control: AbstractControl, path: string, out: Record<string, unknown>) => {
      if (control instanceof FormGroup || control instanceof FormArray) {
        Object.entries(control.controls).forEach(([key, child]) =>
          walk(child as AbstractControl, path ? `${path}.${key}` : key, out)
        );
        if (control.errors) out[path || '(form)'] = { errors: control.errors };
      } else if (control.invalid) {
        out[path] = { value: control.value, errors: control.errors };
      }
    };
    indexes.forEach((i) => {
      const form = this.formOfStep(i);
      const fields: Record<string, unknown> = {};
      if (form) walk(form, '', fields);
      result[this.steps[i].id] = form ? fields : { '(form)': 'missing' };
    });
    return result;
  }

  /** Runs a step's own rules with their dialogs, like forward navigation in linear mode. */
  private async runStepRules(index: number, comp: WizardStepComponent | undefined): Promise<boolean> {
    const def = this.steps[index];
    const require = def.requireValidForm ?? this.defaultRequireValidForm;

    try {
      if (this.isFormStep(comp) && comp.beforeNext) {
        const ok = await this.withTimeout(this.toBool(comp.beforeNext()), this.asyncTimeout, 'beforeNext');
        if (!ok) return false;
      } else if (!require && comp?.isValid) {
        const ok = await this.withTimeout(this.toBool(comp.isValid()), this.asyncTimeout, 'isValid');
        if (!ok) return false;
      }

      if (def.canLeave) {
        const ok = await this.withTimeout(
          this.toBool(def.canLeave(this.accessor)),
          this.asyncTimeout,
          'canLeave'
        );
        if (!ok) return false;
      }
      return true;
    } catch (error) {
      this.navigationError.emit({
        step: def.id,
        error: error instanceof Error ? error : new Error(String(error)),
        phase: 'validation',
      });
      return false;
    }
  }

  /** Scrolls to and focuses the first invalid input (in visual order) of the mounted step. */
  private async focusFirstInvalidControl(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve)); // let the step paint
    const root = this.currentRef?.location?.nativeElement as HTMLElement | undefined;
    if (!root) return;

    const target =
      Array.from(root.querySelectorAll<HTMLElement>('.ng-invalid')).find(
        (el) =>
          el.tagName !== 'FORM' &&
          !el.hasAttribute('formgroupname') &&
          !el.hasAttribute('formarrayname') &&
          !el.querySelector('.ng-invalid') && // leaf controls only
          el.offsetParent !== null // visible (skips inactive tabs / collapsed blocks)
      ) ??
      root.querySelector<HTMLElement>('app-validation-messages .validation-message') ??
      root;

    const focusableSelector =
      'input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    // Honor a programmatically focusable control host, such as a picker that opens on input focus.
    const focusable = target.matches(`${focusableSelector}, [tabindex="-1"]`)
      ? target
      : target.querySelector<HTMLElement>(focusableSelector);

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try {
      (focusable ?? target).focus({ preventScroll: true });
    } catch {
      /* ignore */
    }
  }

  private setValidatingSubmit(value: boolean): void {
    this.validatingSubmit = value;
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }

  private emitSubmitBlocked(
    fromId: string,
    index: number,
    reason: 'validation' | 'hook',
    details: string
  ): void {
    this.navigationBlocked.emit({ from: fromId, to: this.steps[index].id, reason, details });
  }

  /** Full-pipeline indexes of the currently visible steps. */
  private visibleIndexes(): number[] {
    const out: number[] = [];
    for (let i = 0; i < this.steps.length; i++) {
      if (this.isVisible(this.steps[i])) out.push(i);
    }
    return out;
  }

  /** The persisted form of a step, or the one from its definition if it was never mounted. */
  private formOfStep(index: number): FormGroup | null {
    const def = this.steps[index];
    return def ? this.formFor(def.id) : null;
  }

  /** True when the step requires a valid form and its form is missing or invalid. */
  private isStepFormInvalid(index: number): boolean {
    const def = this.steps[index];
    if (!def || !(def.requireValidForm ?? this.defaultRequireValidForm)) return false;
    const form = this.formOfStep(index);
    return !form || form.invalid;
  }

  /** Rejects if `promise` does not settle within `ms`. */
  private async withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timer = setTimeout(() => reject(new Error(`${label} timeout`)), ms);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  //#endregion

  //#region Public Enhanced API

  /** Get current step information. */
  public getCurrentStep(): { id: string; index: number; definition: StepDefinition } | null {
    const step = this.active();
    return step ? { id: step.id, index: this.index, definition: step } : null;
  }

  /** Get all visible steps with their current state. */
  public getVisibleSteps(): Array<{
    id: string;
    index: number;
    definition: StepDefinition;
    visited: boolean;
    completed: boolean;
    valid: boolean;
  }> {
    return this.steps
      .map((step, index) => ({ step, index }))
      .filter(({ step }) => this.isVisible(step))
      .map(({ step, index }) => {
        const record = this.registry.get(step.id);
        return {
          id: step.id,
          index,
          definition: step,
          visited: record?.visited ?? false,
          completed: this.completedFor(step),
          valid: record?.validationCache?.valid ?? true,
        };
      });
  }

  /** Reset the stepper to initial state. */
  public reset(clearLocalStorage = false): void {
    // Clear state
    this.registry.clear();
    this.completed.clear();
    this.navigationHistory = [];
    this.navigating = false;
    this.metrics = {
      navigationCount: 0,
      averageNavigationTime: 0,
      slowestNavigation: 0,
      validationCacheHits: 0,
    };

    // Clear localStorage if requested
    if (clearLocalStorage && this.autoSaveKey) {
      localStorage.removeItem(this.autoSaveKey);
    }

    // Reset to initial step
    const startIndex = this.resolveStartIndex(this.startAt);
    this.index = startIndex;

    // Re-render
    void this.renderActive();
    this.rebuildPrimeModels();

    if (this.debug) {
      console.log('[ConfigStepper] Reset completed');
    }
  }

  /** Validate all visible steps. */
  public async validateAllSteps(): Promise<{ valid: boolean; invalidSteps: string[] }> {
    const invalidSteps: string[] = [];

    for (const step of this.steps) {
      if (!this.isVisible(step)) continue;

      const isValid = await this.isStepValidCached(step.id);
      if (!isValid) {
        invalidSteps.push(step.id);
      }
    }

    return {
      valid: invalidSteps.length === 0,
      invalidSteps,
    };
  }

  //#endregion

  private steps2: StepDefinition[] = [];

  getSteps(): ReadonlyArray<StepDefinition> {
    return this.steps2;
  }
}

//#endregion
