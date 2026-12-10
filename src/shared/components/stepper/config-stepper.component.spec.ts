import { Component, OnInit, inject } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';
import { SpinnerService } from '@core/services/shared/spinner.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MessageService } from 'primeng/api';
import { ConfigStepperComponent } from './config-stepper.component';
import { FormWizardStepComponent, StepDefinition, StepperApi } from './stepper.types';

/**
 * The only step component used by these tests. Per form, a test can control the result of
 * `beforeNext` (`hooks`) and what the step does when it sets up (`setups`).
 */
@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <input class="name" formControlName="name" />
      @if (form.contains('conditions')) {
        <input type="checkbox" formControlName="conditions" style="appearance: none; border: 1px solid" />
      }
    </form>
  `,
})
class StubStepComponent implements OnInit, FormWizardStepComponent {
  static hooks = new Map<FormGroup, jasmine.Spy>();
  static setups = new Map<FormGroup, (step: StubStepComponent) => void>();
  form!: FormGroup;
  stepper!: StepperApi;
  dialog = inject(MatDialog);
  loading = inject(SpinnerService);

  ngOnInit(): void {
    StubStepComponent.setups.get(this.form)?.(this);
  }

  beforeForward?: () => boolean;

  beforeNext(): Promise<boolean> {
    const spy = StubStepComponent.hooks.get(this.form);
    return Promise.resolve(spy ? spy(this) : true);
  }

  /** Opens the app's alert popup, like a step's own validation popup. */
  openAlert(): void {
    this.dialog.open(GenericModalAlertComponent, { data: { title: 'title', message: 'message' } });
  }
}

/** How many times `dropExtraFieldAfterLookup` ran (each run makes one simulated request). */
let lookupCount = 0;

/**
 * Setup behavior like the venue step: the form starts with `extra` required, and the step drops that
 * once its lookup returns, so the form is only valid after the step has been set up. The lookup is
 * simulated through SpinnerService, which the app's loading interceptor updates around every request.
 */
function dropExtraFieldAfterLookup(step: StubStepComponent): void {
  lookupCount++;
  step.loading.show();
  setTimeout(() => {
    step.form.get('extra')?.clearValidators();
    step.form.get('extra')?.updateValueAndValidity();
    step.loading.hide();
  }, 150);
}

function makeForm(value: string | null): FormGroup {
  return new FormGroup({ name: new FormControl(value, Validators.required) });
}

function makeSteps(forms: FormGroup[]): StepDefinition[] {
  return forms.map((form, i) => ({
    id: `s${i}`,
    label: `Step ${i}`,
    stepName: `Step ${i}`,
    component: StubStepComponent,
    requireValidForm: true,
    form,
  }));
}

async function waitUntil(predicate: () => boolean, timeoutMs = 3000): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeoutMs) throw new Error('waitUntil timed out');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

describe('ConfigStepperComponent', () => {
  let fixture: ComponentFixture<ConfigStepperComponent>;
  let stepper: ConfigStepperComponent;
  let api: any; // access to private navigation methods
  let submitSpy: jasmine.Spy;
  let blockedSpy: jasmine.Spy;

  beforeEach(async () => {
    StubStepComponent.hooks.clear();
    StubStepComponent.setups.clear();
    lookupCount = 0;
    await TestBed.configureTestingModule({
      imports: [ConfigStepperComponent, TranslateModule.forRoot()],
      providers: [provideNoopAnimations(), MessageService],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  /** 'linear' = default stepper; 'basic' / 'full' = deferValidation with that deferValidationMode. */
  type Mode = 'linear' | 'basic' | 'full';

  function setMode(mode: Mode): void {
    fixture.componentRef.setInput('deferValidation', mode !== 'linear');
    if (mode !== 'linear') fixture.componentRef.setInput('deferValidationMode', mode);
  }

  function create(forms: FormGroup[], mode: Mode = 'full'): void {
    fixture = TestBed.createComponent(ConfigStepperComponent);
    stepper = fixture.componentInstance;
    api = stepper as any;
    fixture.componentRef.setInput('steps', makeSteps(forms));
    setMode(mode);
    submitSpy = jasmine.createSpy('submit');
    blockedSpy = jasmine.createSpy('navigationBlocked');
    stepper.submit.subscribe(submitSpy);
    stepper.navigationBlocked.subscribe(blockedSpy);
    fixture.detectChanges();
  }

  const currentId = () => stepper.getCurrentStep()?.id;

  /** Clicks "finish" on the last step and waits for the submit-time check to end. */
  async function finish(): Promise<void> {
    await api.goNext();
    await waitUntil(() => !stepper.validatingSubmit);
    await new Promise((resolve) => setTimeout(resolve, 20)); // focus step
  }

  async function goToLast(count: number): Promise<void> {
    for (let i = 0; i < count - 1; i++) await api.goNext();
    expect(currentId()).toBe(`s${count - 1}`);
  }

  it('keeps an unchecked final condition neutral while requiring acceptance to submit', async () => {
    const summary = makeForm('summary');
    const conditions = new FormControl(false, Validators.requiredTrue);
    summary.addControl('conditions', conditions);
    create([makeForm('details'), summary], 'linear');
    const body = fixture.nativeElement.querySelector('.config-stepper__body') as HTMLElement;
    expect(body.classList).not.toContain('config-stepper__body--final');

    await goToLast(2);
    await finish();
    fixture.detectChanges();

    const checkbox = body.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(body.classList).toContain('config-stepper__body--final');
    expect(checkbox.checked).toBeFalse();
    expect(checkbox.classList).toContain('ng-invalid');
    expect(checkbox.classList).toContain('ng-touched');
    expect(getComputedStyle(checkbox).borderTopColor).toBe('rgb(108, 115, 127)');
    expect(submitSpy).not.toHaveBeenCalled();

    checkbox.click();
    await finish();
    expect(conditions.value).toBeTrue();
    expect(submitSpy).toHaveBeenCalledTimes(1);
  });

  // ── deferValidation + deferValidationMode 'full' (default mode of create()) ──────────────────

  it('Next on an invalid form moves forward and does not report a block', async () => {
    create([makeForm(null), makeForm('x')]);
    await api.goNext();
    expect(currentId()).toBe('s1');
    expect(blockedSpy).not.toHaveBeenCalled();
  });

  it('Step headers are clickable and jump forward', async () => {
    create([makeForm(null), makeForm(null), makeForm('x')]);
    expect(fixture.nativeElement.querySelector('.p-stepper').classList).not.toContain('p-readonly');
    stepper.onHeaderRequest(2);
    await waitUntil(() => currentId() === 's2' && !api.navigating);
    stepper.onHeaderRequest(0);
    await waitUntil(() => currentId() === 's0' && !api.navigating);
  });

  it('An opted-in forward header runs the host check before selecting the step', async () => {
    create([makeForm(null), makeForm('x')]);
    fixture.componentRef.setInput('runBeforeNextOnHeaderClick', true);
    let blockForward = true;
    const beforeNext = jasmine.createSpy('beforeNext').and.callFake((event) => {
      if (blockForward) event.preventDefault();
    });
    stepper.beforeNext.subscribe(beforeNext);
    fixture.detectChanges();

    const headers = fixture.nativeElement.querySelectorAll('p-step');
    headers[1].querySelector('button').click();
    fixture.detectChanges();

    expect(beforeNext).toHaveBeenCalledOnceWith({
      currentStep: 's0',
      nextStep: 's1',
      preventDefault: jasmine.any(Function),
    });
    expect(currentId()).toBe('s0');
    expect(headers[0].getAttribute('aria-current')).toBe('step');

    blockForward = false;
    headers[1].querySelector('button').click();
    await waitUntil(() => currentId() === 's1' && !api.navigating);

    beforeNext.calls.reset();
    headers[0].querySelector('button').click();
    await waitUntil(() => currentId() === 's0' && !api.navigating);
    expect(beforeNext).not.toHaveBeenCalled();
  });

  for (const mode of ['full', 'linear'] as const) {
    it(mode + ': blocks Next and forward header clicks when a step rejects navigation', async () => {
      create([makeForm('x'), makeForm(null), makeForm('x')], mode);
      await api.goNext();

      const venue = api.currentRef.instance as StubStepComponent;
      const guard = jasmine.createSpy('beforeForward').and.callFake(() => {
        venue.openAlert();
        return false;
      });
      venue.beforeForward = guard;
      fixture.detectChanges();
      const open = spyOn(TestBed.inject(MatDialog), 'open');

      await api.goNext();
      expect(currentId()).toBe('s1');
      expect(open).toHaveBeenCalledTimes(1);

      const headers: NodeListOf<HTMLButtonElement> =
        fixture.nativeElement.querySelectorAll('p-step button');
      expect(headers[2].disabled).toBeFalse();
      headers[2].click();
      await waitUntil(() => !api.navigating);
      fixture.detectChanges();
      expect(currentId()).toBe('s1');
      expect(fixture.nativeElement.querySelector('p-step[aria-current="step"] button')).toBe(headers[1]);
      expect(open).toHaveBeenCalledTimes(2);
      expect(blockedSpy).toHaveBeenCalledTimes(2);

      headers[0].click();
      await waitUntil(() => currentId() === 's0' && !api.navigating);
      expect(guard).toHaveBeenCalledTimes(2);
    });
  }

  it('A step reached by header jump can read steps that were never shown', async () => {
    const skipped = makeForm('from-api');
    create([makeForm(null), skipped, makeForm('x')]);

    stepper.onHeaderRequest(2);
    await waitUntil(() => currentId() === 's2' && !api.navigating);

    const shown = api.currentRef.instance as StubStepComponent;
    expect(shown.stepper.valueOf<{ name: string }>('s1')).toEqual({ name: 'from-api' });
    expect(shown.stepper.formOf('s1')).toBe(skipped);
  });

  it('Next and header clicks defer beforeNext hooks until submit', async () => {
    const forms = [makeForm('x'), makeForm(null), makeForm('x')];
    const hooks = forms.map((form, i) => {
      const hook = jasmine.createSpy(`hook${i}`).and.callFake((comp: StubStepComponent) => {
        comp.openAlert();
        return false;
      });
      StubStepComponent.hooks.set(form, hook);
      return hook;
    });
    const dialogs = TestBed.inject(MatDialog);
    const openSpy = spyOn(dialogs, 'open').and.callThrough();
    create(forms);

    await api.goNext(); // valid step → next
    await api.goNext(); // invalid step → next
    stepper.onHeaderRequest(0); // header, back
    await waitUntil(() => currentId() === 's0' && !api.navigating);
    stepper.onHeaderRequest(1); // header, forward
    await waitUntil(() => currentId() === 's1' && !api.navigating);

    hooks.forEach((hook) => expect(hook).not.toHaveBeenCalled());
    expect(openSpy).not.toHaveBeenCalled();
    expect(dialogs.openDialogs.length).toBe(0);
  });

  it('Finish with invalid steps goes straight to the first one and marks all of them', async () => {
    const forms = [makeForm(null), makeForm('x'), makeForm(null), makeForm('x')];
    const ruleOfStep1 = jasmine.createSpy('rule1').and.returnValue(true);
    create(forms);
    await goToLast(4);
    StubStepComponent.hooks.set(forms[1], ruleOfStep1);
    const shown: string[] = [];
    stepper.stepChange.subscribe((e) => shown.push(e.id));

    await finish();

    expect(shown).toEqual(['s0']); // straight there, no other step shown on the way
    expect(ruleOfStep1).not.toHaveBeenCalled(); // rules only run once all fields are valid
    expect(submitSpy).not.toHaveBeenCalled();
    expect(currentId()).toBe('s0');
    expect(forms[0].get('name')!.touched).toBeTrue();
    expect(forms[2].get('name')!.touched).toBeTrue();
    expect(blockedSpy).toHaveBeenCalled();
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('input.name'));
  });

  it('Finish sets up skipped steps first, so a step that is valid once set up does not block (copy/draft case)', async () => {
    const adjusting = new FormGroup({
      name: new FormControl('from-api', Validators.required),
      extra: new FormControl(null, Validators.required), // dropped by the step on setup
    });
    const steps = makeSteps([makeForm('x'), adjusting, makeForm('x')]);
    StubStepComponent.setups.set(adjusting, dropExtraFieldAfterLookup);
    fixture = TestBed.createComponent(ConfigStepperComponent);
    stepper = fixture.componentInstance;
    api = stepper as any;
    fixture.componentRef.setInput('steps', steps);
    setMode('full');
    submitSpy = jasmine.createSpy('submit');
    stepper.submit.subscribe(submitSpy);
    const shown: string[] = [];
    stepper.stepChange.subscribe((e) => shown.push(e.id));
    fixture.detectChanges();

    stepper.onHeaderRequest(2); // jump over step 1, it is never shown
    await waitUntil(() => currentId() === 's2' && !api.navigating);
    expect(adjusting.invalid).toBeTrue();

    // Like the app's SignalR notifications: a timer that never stops must not delay the check
    const keepAlive = setInterval(() => {}, 30);
    const started = Date.now();
    try {
      await finish();
    } finally {
      clearInterval(keepAlive);
    }

    expect(Date.now() - started).toBeLessThan(1500);
    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(currentId()).toBe('s2');
    expect(shown).toEqual(['s2']); // only the header jump; the check never moved the user
  });

  it('Opening the last step sets the others up in the background, so finish loads nothing more', async () => {
    const adjusting = new FormGroup({
      name: new FormControl('from-api', Validators.required),
      extra: new FormControl(null, Validators.required),
    });
    const steps = makeSteps([makeForm('x'), adjusting, makeForm('x')]);
    StubStepComponent.setups.set(adjusting, dropExtraFieldAfterLookup);
    fixture = TestBed.createComponent(ConfigStepperComponent);
    stepper = fixture.componentInstance;
    api = stepper as any;
    fixture.componentRef.setInput('steps', steps);
    setMode('full');
    submitSpy = jasmine.createSpy('submit');
    stepper.submit.subscribe(submitSpy);
    fixture.detectChanges();
    lookupCount = 0;

    // Arriving on the last step starts the setup; the user has not clicked finish
    stepper.onHeaderRequest(2);
    await waitUntil(() => currentId() === 's2' && !api.navigating);
    await waitUntil(() => adjusting.valid);
    expect(lookupCount).toBe(1);
    expect(submitSpy).not.toHaveBeenCalled();

    // Finish reuses those steps: no new setup, no waiting for a request
    const started = Date.now();
    await finish();
    expect(Date.now() - started).toBeLessThan(140); // the simulated request alone takes 150 ms
    expect(lookupCount).toBe(1);
    expect(submitSpy).toHaveBeenCalledTimes(1);

    // Leaving the last step drops the hidden steps; coming back sets them up again
    stepper.onHeaderRequest(0);
    await waitUntil(() => currentId() === 's0' && !api.navigating);
    expect(api.preparedSteps).toBeNull();
    expect(api.offscreen.length).toBe(0);

    stepper.onHeaderRequest(2);
    await waitUntil(() => currentId() === 's2' && !api.navigating);
    expect(lookupCount).toBe(2);
  });

  it("On finish, a failing step rule shows its popup, stops on that step and never runs the last step's hook", async () => {
    const forms = [makeForm('x'), makeForm('x'), makeForm('x')];
    const ruleOfStep1 = jasmine.createSpy('rule1').and.callFake((comp: StubStepComponent) => {
      comp.openAlert(); // the step's own validation popup
      return false;
    });
    const hookOfLast = jasmine.createSpy('last').and.returnValue(true);
    StubStepComponent.hooks.set(forms[1], ruleOfStep1);
    StubStepComponent.hooks.set(forms[2], hookOfLast);
    create(forms);
    await goToLast(3);
    expect(ruleOfStep1).not.toHaveBeenCalled(); // not while navigating

    await finish();

    expect(submitSpy).not.toHaveBeenCalled();
    expect(currentId()).toBe('s1');
    expect(ruleOfStep1).toHaveBeenCalledTimes(1);
    expect(TestBed.inject(MatDialog).openDialogs.length).toBe(1); // stays open for the user
    expect(hookOfLast).not.toHaveBeenCalled();
  });

  it('Problems are reported in step order: a failed rule on an earlier step wins over invalid fields on a later step', async () => {
    // Like: speakers removed on step 7, required checkboxes not ticked on the last step
    const forms = [makeForm('x'), makeForm('x'), makeForm(null)];
    const ruleOfStep1 = jasmine.createSpy('rule1').and.returnValue(false);
    StubStepComponent.hooks.set(forms[1], ruleOfStep1);
    create(forms);
    const hostFinishHandler = jasmine.createSpy('hostBeforeNext');
    stepper.beforeNext.subscribe(hostFinishHandler);
    await goToLast(3);
    hostFinishHandler.calls.reset(); // ignore the calls made while navigating

    await finish();

    expect(currentId()).toBe('s1'); // not the last step
    expect(ruleOfStep1).toHaveBeenCalledTimes(1);
    expect(hostFinishHandler).not.toHaveBeenCalled(); // the host's own check waits for earlier steps
    expect(forms[2].get('name')!.touched).toBeTrue(); // its errors show when the user gets there
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('An invalid form on an earlier step wins over a failed rule on a later step', async () => {
    const forms = [makeForm(null), makeForm('x'), makeForm('x')];
    const ruleOfStep1 = jasmine.createSpy('rule1').and.returnValue(false);
    StubStepComponent.hooks.set(forms[1], ruleOfStep1);
    create(forms);
    await goToLast(3);

    await finish();

    expect(currentId()).toBe('s0');
    expect(ruleOfStep1).not.toHaveBeenCalled();
  });

  it("The host's finish handler runs once earlier steps passed and can stop the finish (e.g. terms popup)", async () => {
    const forms = [makeForm('x'), makeForm('x'), makeForm(null)];
    create(forms);
    await goToLast(3);
    const hostFinishHandler = jasmine
      .createSpy('hostBeforeNext')
      .and.callFake((e: { nextStep: string | null; preventDefault: () => void }) => {
        if (e.nextStep === null) e.preventDefault(); // host shows its own popup
      });
    stepper.beforeNext.subscribe(hostFinishHandler);

    await finish();

    expect(hostFinishHandler).toHaveBeenCalledTimes(1);
    expect(hostFinishHandler.calls.mostRecent().args[0].nextStep).toBeNull();
    expect(currentId()).toBe('s2');
    expect(blockedSpy).not.toHaveBeenCalled(); // the host handled it; the stepper did nothing more
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('Everything valid emits submit once and ends on the last step', async () => {
    const forms = [makeForm('x'), makeForm('x'), makeForm('x')];
    create(forms);
    const hostFinishHandler = jasmine.createSpy('hostBeforeNext');
    stepper.beforeNext.subscribe(hostFinishHandler);
    await goToLast(3);
    hostFinishHandler.calls.reset();

    await finish();

    expect(hostFinishHandler).toHaveBeenCalledTimes(1); // still told before submitting
    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(currentId()).toBe('s2');
  });

  it('Next/Back are ignored while the submit-time check runs', async () => {
    create([makeForm('x'), makeForm('x')]);
    stepper.validatingSubmit = true;

    await api.goNext();
    await api.goPrev();

    expect(currentId()).toBe('s0');
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('A header click during the submit-time check cancels it and goes straight to that step', async () => {
    const forms = [makeForm('x'), makeForm('x'), makeForm('x')];
    const slowRule = jasmine
      .createSpy('slowRule')
      .and.callFake(() => new Promise((resolve) => setTimeout(() => resolve(true), 200)));
    create(forms);
    await goToLast(3);
    StubStepComponent.hooks.set(forms[0], slowRule);
    const stepChanges: string[] = [];
    stepper.stepChange.subscribe((e) => stepChanges.push(e.id));

    void api.goNext(); // Send
    await waitUntil(() => slowRule.calls.count() === 1);

    // The check is on step 0, but the header still shows the user's step
    expect(stepper.validatingSubmit).toBeTrue();
    expect(stepper.primeActiveIndex).toBe(2);

    stepper.onHeaderRequest(1);
    await waitUntil(() => !stepper.validatingSubmit);

    expect(currentId()).toBe('s1');
    expect(stepper.primeActiveIndex).toBe(1);
    expect(submitSpy).not.toHaveBeenCalled();
    expect(stepChanges).toEqual(['s1']); // the host only hears about the final step
  });

  // ── Other modes must keep behaving as before (wizards that did not opt in to 'full') ────────

  it('linear (default): Next on an invalid form stays on the step and headers are not clickable', async () => {
    create([makeForm(null), makeForm('x')], 'linear');

    await api.goNext();

    expect(currentId()).toBe('s0');
    expect(blockedSpy).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.p-stepper').classList).toContain('p-readonly');
  });

  it('linear (default): finish with an invalid earlier step does not submit', async () => {
    const forms = [makeForm('x'), makeForm('x')];
    create(forms, 'linear');
    await goToLast(2);
    forms[0].get('name')!.setValue(null);

    await api.goNext();
    await waitUntil(() => currentId() === 's0' && !api.navigating);

    expect(submitSpy).not.toHaveBeenCalled();
    expect(stepper.validatingSubmit).toBeFalse();
  });

  it("deferValidation 'basic' (default mode): Next does not run step hooks", async () => {
    const form = makeForm('x');
    const hook = jasmine.createSpy('hook').and.returnValue(false);
    StubStepComponent.hooks.set(form, hook);
    create([form, makeForm('x')], 'basic');

    await api.goNext();

    expect(currentId()).toBe('s1');
    expect(hook).not.toHaveBeenCalled();
  });

  it("deferValidation 'basic': finish jumps to a step never opened in this session (unchanged behavior)", async () => {
    create([makeForm('x'), makeForm('x'), makeForm('x')], 'basic');
    stepper.onHeaderRequest(2); // skip step 1
    await waitUntil(() => currentId() === 's2' && !api.navigating);

    await api.goNext();
    await waitUntil(() => currentId() === 's1' && !api.navigating);

    expect(submitSpy).not.toHaveBeenCalled();
    expect(stepper.validatingSubmit).toBeFalse(); // the 'full' check never ran
  });

  it("deferValidation 'basic': finish submits once every step was opened and is valid", async () => {
    create([makeForm('x'), makeForm('x'), makeForm('x')], 'basic');
    await goToLast(3);

    await api.goNext();
    await waitUntil(() => submitSpy.calls.count() === 1);

    expect(currentId()).toBe('s2');
  });
});
