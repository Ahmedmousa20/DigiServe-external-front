# Summit new-request stepper: validate on submit instead of per step

## 1. Goal

In the **new-request** stepper of all five summit e-services:

1. The user can move to the next step (Next button or step header) **without** passing that step's validation.
2. The step headers on the left (number + step name) are **clickable**: clicking any step takes the user straight to it, forward or backward.
3. When the user clicks the final **Send** button, and before anything is sent to the backend, validate **all** steps:
   - If any step is invalid: navigate to the **first invalid step**, **focus the first invalid input** there, and show the validation errors on **every invalid input in every step**.
   - If all steps are valid: continue the existing submit flow unchanged (confirm dialog → `save$` → `model.save()`).

## 2. Hard constraints

| Do NOT change | Why |
|---|---|
| Behavior of the shared stepper for wizards that did not opt in | `config-stepper` is used by 50+ templates. The new behavior is **opt-in** (`deferValidation` + `deferValidationMode="full"`); the default (linear) mode and the existing `deferValidation` 'basic' mode must behave exactly as before. Unit tests cover both. |
| Meeting and exhibition wizards (`src/features/pages/meting/**`, `meeting/**`, `exhibition/**`) | Not part of this change. They get the same fixes later by opting in (see §10). |
| Any step component under `src/features/pages/summit/shared-steps/**` or `src/features/pages/summit/*/steps/**` (TS, HTML, `beforeNext()`, `ngOnInit`, validators). Exception: the two summary steps' display (§11). | Requirement: "don't change anything in the inner logic of the steps" |
| Any `*-modification*` or `*-cancellation*` component, template or steps config | Requirement: modification and cancellation steppers keep current behavior |
| The `*-steps.config.ts` files of the new-request steppers (`requireValidForm: true` stays) | `requireValidForm` is still used by the submit-time check |
| Host TS files (`beforeSave`, `onSubmitHandler`, `onBeforeNext`, draft saving, `patchFormFromApi`) | Not part of the request; hosts only add two attributes in their templates |

## 3. Scope: the files that change

| # | File | Change |
|---|---|---|
| 1 | `src/shared/components/stepper/config-stepper.component.ts` | New input `deferValidationMode: 'basic' \| 'full'` (default `'basic'`) and the 'full' behavior: hidden-setup submit check (prepared when the last step opens), focus helper, header-click cancel |
| 2 | `src/shared/components/stepper/config-stepper.component.html` | Hidden `#offscreen` container; busy class / `aria-busy` on the root `<section>` |
| 3 | `src/shared/components/stepper/config-stepper.component.scss` | Footer disabled while checking; hidden container |
| 4 | `src/shared/components/stepper/config-stepper.component.spec.ts` | **New.** Unit tests for 'full' plus regression tests for linear and 'basic' (§8) |
| 5–9 | `src/features/pages/summit/{forum,conference,seminar,accompanying-commercial,accompanying-consumptive}/<name>.component.html` | Add `[deferValidation]="true"` and `deferValidationMode="full"` to `<config-stepper>` |
| 10 | `src/shared/components/stepper/docs/README.md` | Document the inputs |

Routes that load the summit components: forum in `src/core/routes/admin.routes.ts` (~line 1446–1520); the others in `src/core/routes/summit-route/*.route.ts`. Each component serves 4 routes: **new**, **draft** (`requestNumber`), **returned-for-edit** (`<x>Id`), and **copy** (`requestNumberCopy`). The new behavior applies to all four because they share one component. This is intended: they are all the "new request" wizard, not the modification wizard.

### Relation to `deferValidation` (commit `3bf6eeac`, `fix/edit-draft`)

That commit added the opt-in `deferValidation` input, used by the four meeting wizards when resuming a draft (`[deferValidation]="isDraft"`). It already gives: free navigation, clickable headers (`[linear]="linear && !deferValidation"` on `<p-stepper>`), `formFor()` falling back to the step definition's form for steps not opened yet, and `markForCheck()` after header rebuilds. Its submit check (`findFirstFailingStep`) is kept as the **'basic'** mode, unchanged, so the meeting drafts behave exactly as before.

'basic' has known gaps, which is why summit uses **'full'**: it sends the user to every step not opened in this session that has a `beforeNext()` (bouncing step by step), it checks forms before steps have switched their required fields (the "step 5" problem, §5.2), and it marks errors on one step only.

An earlier version of this work kept a summit-only copy of the stepper (`summit-config-stepper`). It was removed; the logic now lives only in the shared stepper.

## 4. How it works today (read before coding)

Flow on **Next** (`ConfigStepper.goNext()` → `goTo()` → `evaluateForwardPoliciesEnhanced()`):

1. `requireValidForm` → if the current step's `FormGroup` is invalid: `markAllAsTouched()`, scroll, **block**.
2. Step component `beforeNext()` → if it returns `false`, **block**. In summit, every step has one, and these hooks do two things at once:
   - **Business rules that open an alert modal and return `false`.** Examples: date ≥ today (`summit-date-step`), halls capacity / zones count (`summit-placement-step`), min external speakers (`summit-speakers-step`), sponsors / side events / products (participation steps), men + women = total (`summit-attendence-step`).
   - **Side effects that later code depends on:**
     - `summit-placement-step` → `passLocationAndCityToSummary()` writes `LOCALSTORAGE_ENUM.LOCATION` / `CITY`, which the **summary step reads in `ngOnInit`** to display location and city.
     - `*-participation` steps → set `fkServiceId` on the `event-details` form.
     - `summit-attendence-step` → `calcoulateTypeOfEventAccordingAttendence()` patches `isLocalEvent`.
3. `canLeave` / `canEnter` (not used by summit, but keep supporting them).

Flow on **Send** (last step): `goNext()` emits `beforeNext` (seminar, accompanying-commercial and accompanying-consumptive bind it to `onBeforeNext()`, which checks the terms form), then `finish()`. In the shared stepper, `finish()` only marks the **first** invalid step, scrolls in the **current** (wrong) DOM, then navigates. It never focuses anything in the target step, and it never runs `beforeNext()` business rules.

**Important:** the **last** step's `beforeNext()` is never called, because `goNext()` calls `finish()` directly when there is no next step. The summary steps' hook is also inverted (`if (await isStepValid('order-summary')) return false`). The submit-time check must **never call the last step's `beforeNext()`**, or valid requests become impossible to send.

Errors are displayed by `app-validation-messages` (`src/shared/validation-message/`), which renders when `control.errors && control.touched`. It uses `startWith(null)`, so a control marked touched **before** its step is mounted shows its error as soon as the step mounts. This is what lets us show errors on steps the user is not currently looking at.

Every summit step has `form: fb.group(...)` in its `StepDefinition`, so **every step's `FormGroup` exists from the start**, even if the step was never visited. Form validity can be checked without mounting the step. Business rules in `beforeNext()` depend on component state (`hallsListTable`, `summitExternalSpeaker`, `summitSponsors`, …), so they **require the step to be mounted**. That state is rebuilt from the form in each component's `ngOnInit`, which is exactly what happens today on Back/Next.

## 5. Design (`deferValidationMode: 'full'` in the shared stepper)

### 5.1 Forward navigation (Next and header click)

With `deferValidation` on (both modes), forward moves are never checked; `goTo()` only applies the forward policies in linear mode:

```ts
const forward = targetIndex > this.index;
if (this.linear && !this.deferValidation && forward && !backward) {
  const ok = await this.evaluateForwardPoliciesEnhanced(this.index, targetIndex); // linear mode only
  if (!ok) return;
}
```

**Step hooks do not run while navigating.** `beforeNext()` / `isValid()` and the validation popups they open run only in the submit check (§5.2), on Send. An earlier version ran each step's `beforeNext()` "quietly" on Next (result ignored, its dialogs closed right away) to keep its side effects; the dialog's closing animation was still visible as a flash (e.g. leaving the speakers step without the speakers file), so it was removed.

Nothing in the summit wizards depends on those side effects while navigating:

| Side effect of a `beforeNext()` | Why it is not needed on Next |
|---|---|
| `*-participation` → sets `fkServiceId` on the `event-details` form | Nothing reads it before Send. The submit check runs every step's hook before submitting, and the hosts set it themselves in the payload and when saving a draft. |
| `summit-attendence-step` → patches `isLocalEvent` | Only read on the request details pages after submission; set again by the submit check. The summary computes local/international itself. |
| `summit-placement-step` → `passLocationAndCityToSummary()` (localStorage) | The summary resolves city and venue from the request's own ids (§11). |

A wizard that opts in to 'full' later must be checked for the same thing (§10).

Back navigation stays as it was (no validation, no hooks).

While the submit-time check is running (`validatingSubmit`, only ever set in 'full' mode), `goNext`, `goPrev` and `goTo` return early, and `onHeaderRequest` cancels the check (§5.5).

### 5.2 Submit-time validation (`finish()`)

```ts
private finish(): void {
  if (this.deferValidation) {
    void (this.usesFullDeferredValidation ? this.finishDeferredFull() : this.finishDeferred());
    return;
  }
  // ... linear mode, unchanged ...
}
```

The "build snapshot → `saveStepModels` or `submit.emit`" tail is `completeFinish()`, called only after validation passes.

**Why the steps are set up before checking:** a step form is only reliable once its step has set itself up. Several steps switch their required fields in `ngOnInit` or after loading lookups. Example: the venue step's model always starts with the permanent-venue documents required (`bokkEventLocationDocId`, `generalEventPlanDocId`); the step drops them after `loadLocationCategories()` → `onTypeGroupSelected()` → `toggleRequiredValidationByFlag()` when the saved category is temporary. The participation steps do the same with their sponsor / side-event fields. Steps the user never opened (header jump, copy, draft) look invalid until then, which made Send jump to step 5, then step 6, and so on.

`finishDeferredFull()` (the visible step never changes while it runs; only the footer is disabled):

1. **Set up every step except the one on screen** in a hidden container (`#offscreen`, `display: none`), wired like a visible step (same `FormGroup`, same stepper API), and wait until their data has loaded (`waitForStepsToLoad()`, below). This normally happened already: the steps are set up in the background **as soon as the last step opens** (`syncPreparedSteps()` → `prepareStepsOffscreen()`), so the requests they make run while the user reads the last step and the check starts at once when Send is clicked.
2. **Go through the steps in order and stop at the first problem.** For each step: if its form is invalid → `goToFirstInvalidStep()` (`markAllAsTouched()` on every invalid step form, so errors show on every invalid input of every step; go **directly** to the first invalid step; focus its first invalid input). Otherwise run the step's own rules, for every step **except the last** (see §4): `beforeNext()` / `isValid()` + `canLeave`, **with** their dialogs, on the hidden instances; a failure → go directly to that step, its dialog explains the problem (later invalid forms are still marked touched). Step order matters: speakers removed on step 7 is reported before unticked checkboxes on step 9.
3. **Check all forms again** (rules can patch other steps' forms).
4. **The host's own finish handlers** (the `beforeNext` output with `nextStep: null`, and the `onNext` input) run next, only **after every earlier step passed** (`hostAllowsFinish()`), i.e. when the outcome is "submit" or the only invalid form is the last step's. In linear mode they run before `finish()`; here `goNext()` skips them and `finishDeferredFull()` calls them at the right point. This keeps the seminar / accompanying-* terms popup (`onBeforeNext`) from jumping ahead of an earlier step's problem. If the host does not stop it and nothing is invalid: `completeFinish()` (host `onSubmit` → confirm dialog → save).
5. The hidden instances live as long as the last step is on screen (no other step's form can change meanwhile, so they stay valid; a second Send reuses them). They are destroyed whenever another step is rendered (`renderActive()` → `disposePreparedSteps()`). A step header click during the check cancels it and goes straight to the clicked step.

| Helper | Behavior |
|---|---|
| `prepareStepsOffscreen()` / `disposePreparedSteps()` / `syncPreparedSteps()` | Create (or reuse) the hidden instances for the step on screen and the `ready` promise for their data; destroy them; called after every transition to prepare when the last visible step is on screen |
| `createOffscreenStep(i)` | `offscreen.createComponent(def.component)`, sets `form` (`formFor`) and `stepper` (the API), `detectChanges()` (runs `ngOnInit`), `onShown()` |
| `waitForStepsToLoad(refs, cap)` | One tick (the date step finishes its setup in a `setTimeout`), then waits until **no HttpClient request is in flight on two checks in a row** (a response can start the next request, e.g. venue categories → venues), capped by `asyncTimeout`. "In flight" comes from the app's `SpinnerService.loading$`, which the loading interceptor updates for every request. Angular's own signals do not work here: `HttpClient` runs `fetch` outside Angular's zone (`withFetch()`), so zone tracking misses requests, and the SignalR notifications keep timers pending, so `ApplicationRef.whenStable()` / `PendingTasks` never report idle. Waiting also covers `app-generic-select`, which clears and restores its value while it reloads its options. |
| `goToFirstInvalidStep(invalid)` | Logs the invalid fields per step to the console (`[ConfigStepper] Send stopped, invalid fields:`), marks all invalid step forms touched, `navigateDirect(first)`, `focusFirstInvalidControl()` |
| `navigateDirect(i)` | `transitionToEnhanced(i)` under the `navigating` lock, no hooks or rules |
| `runStepRules(i, comp)` | `beforeNext()` for form steps, else `isValid()`, then `canLeave`, with timeouts. Dialogs are **not** closed: the step's own modal is the message the user needs. |
| `hostAllowsFinish()` | Emits `beforeNext` (`nextStep: null`) and calls `onNext`; `false` if the host prevented the finish |
| `visibleIndexes()` / `formOfStep(i)` / `formFor(id)` / `isStepFormInvalid(i)` | Visible step indexes; persisted form or the definition's form; invalid when `requireValidForm` and the form is missing or invalid |

### 5.3 Focusing the first invalid input

`scrollFirstInvalidControl()` (still used by linear and 'basic' mode) finds the first invalid control by **name** in breadth-first order (not visual order), and its `.ng-invalid` fallback matches the `<form>` element itself. The new `focusFirstInvalidControl()`:

- waits one macrotask for the step to paint;
- picks, in DOM (visual) order, the first `.ng-invalid` element that is not a `<form>` / `formGroupName` / `formArrayName`, has no invalid descendants (leaf), and is visible (`offsetParent !== null`, which skips inactive tabs);
- falls back to the first `app-validation-messages .validation-message`, then the step root;
- scrolls it to the center and focuses it, or its first focusable descendant (`input`, `textarea`, `select`, `button`, `[tabindex]`).

PrimeNG controls (`p-select`, `p-datepicker`, `p-inputnumber`, `p-multiselect`) get `ng-invalid` on their host through `formControlName`, so the inner input is found through `querySelector`. `app-generic-select` and `app-file-upload` work the same way.

### 5.4 Validating state (UI)

- Root `<section>`: `[class.config-stepper--validating]="validatingSubmit"` and `[attr.aria-busy]="validatingSubmit"`.
- No spinner and no hidden body: the steps are set up in the hidden container, so the visible step does not change during the check. The footer gets `pointer-events: none` (dimmed, `cursor: progress`). The header stays clickable (see §5.5).
- The component is `OnPush`; `setValidatingSubmit()` calls `markForCheck()` + `detectChanges()`.

### 5.5 Clickable step headers

**Why they are not clickable in linear mode:** the stepper binds `<p-stepper [linear]="linear">`. With `linear` on, PrimeNG 20 renders every inactive `<p-step>` header as a `<button disabled>` with the `p-disabled` class (`pointer-events: none`). Browsers do not dispatch clicks from disabled buttons, so the existing `(click)="onHeaderRequest(i)"` on `<p-step>` never fires.

**With `deferValidation` (both modes, from `3bf6eeac`):**

```html
<p-stepper [value]="primeActiveIndex + 1" [linear]="linear && !deferValidation" [ngClass]="stepperStyleClass">
```

- The PrimeNG headers are then enabled buttons with a pointer cursor and keyboard support (Enter/Space). Their click bubbles to `(click)="onHeaderRequest(i)"`, which calls `go(id)`. Forward jumps are not blocked (§5.1), and backward jumps never were.
- Steps read each other through `stepper.valueOf()` / `formOf()` (the summary reads all earlier steps in `ngOnInit`; its template has non-null-safe reads like `eventDateForm.issueDateGregorian`). After a header jump the skipped steps were never mounted, so the stepper's accessor falls back to the **form from the step definition** (`formFor()`, when `deferValidation` is on), the same `FormGroup` the step uses once shown, already patched on draft/copy/edit. Without this, the summary throws during rendering (blank values, unlabeled checkboxes, footer still showing "Next").
- Header jumps and Next run no step hooks (§5.1); every step's hook runs at Send (§5.2, step 3).
- The component's own `linear` input stays `true` (hosts pass `[linear]="true"`), which keeps the forward-move code path in `goTo()`.
- In 'full' mode, a header click during the Send check **cancels the check** and goes straight to the clicked step (no submit, no hooks). The check stops at its next await point.

### 5.6 Host changes (5 summit new-request components)

Template only: two attributes on the existing `<config-stepper>`.

```html
<config-stepper
  #stepperRef
  #stepper
  [steps]="steps"
  [linear]="true"
  [deferValidation]="true"
  deferValidationMode="full"
  ...
```

No host `.ts` change. The existing `(beforeNext)="onBeforeNext($event)"` terms check (seminar, accompanying-commercial, accompanying-consumptive) still runs on Send, but only after every earlier step passed (§5.2, step 3), so its popup never hides an earlier step's problem.

## 6. Resulting behavior

| Action | Before | After (summit new-request) |
|---|---|---|
| Next with an invalid step | Blocked; errors shown | Moves to the next step; no errors and no modals |
| Click a step header (number + name) on the left | Does nothing (headers are disabled buttons) | Goes to that step, forward or backward |
| Back | Allowed | Allowed (unchanged) |
| Step validation popups (`beforeNext`: missing speakers file, halls ≠ zones, …) | Shown on Next, blocking | Never shown while navigating; shown only on Send, on the step that fails |
| Send with invalid inputs in steps 2 and 5 | — | Jumps to step 2, focuses its first invalid input. Errors are already visible on step 5 when the user gets there. |
| Send with a broken business rule on a step (e.g. halls ≠ zones, speakers removed) | — | Jumps to that step and shows the step's existing alert modal, even if a later step (e.g. the last step's checkboxes) also has invalid fields: problems are reported in step order |
| Open the last step | Only that step loads | The other steps are also set up out of sight and load their data (their usual lookup / attachment requests) |
| Send with everything valid (including steps never opened, e.g. after a header jump or on copy/draft) | Confirm dialog → save | Confirm dialog at once (the steps were set up when the last step opened; if their data is still loading, the footer is disabled until it arrives) → save |
| Save draft | No validation | No validation (unchanged) |
| Summit modification / cancellation steppers | Linear stepper | Unchanged (they did not opt in) |
| Meeting drafts (`deferValidation`, 'basic') | 'basic' submit check | Unchanged ('basic' is the default mode) |
| Exhibitions, meeting new requests and every other wizard | Linear stepper | Unchanged (they did not opt in) |

## 7. Known trade-offs (accepted)

- **Every step is set up out of sight when the last step opens** so validity and rules are computed on real, set-up steps. This is the only way to enforce the existing rules without changing step code. It costs the requests each step makes when it opens (lookups, attachment downloads), all in parallel, once per visit to the last step; they were moved from the Send click to the opening of the last step so the confirmation is not delayed. Like on Back/Next, steps that subscribe in `ngOnInit` without unsubscribing keep those subscriptions after the hidden instance is destroyed.
- **Header check marks:** `completedFor()` marks every step before the current one as completed (✓), so a skipped invalid step can show ✓ until Send. This is out of scope; a possible follow-up is an error marker on invalid step headers.
- Re-mounting a step re-runs its `ngOnInit`. This already happens on every Back/Next.

## 8. Verification

### Build
```bash
npm run build
```

### Unit tests (`src/shared/components/stepper/config-stepper.component.spec.ts`)
A tiny standalone stub step component (a required control plus a controllable `beforeNext`). Tests 1–11 run with `deferValidation` + `deferValidationMode: 'full'`.

1. Next on an invalid form moves forward and `navigationBlocked` is not emitted.
2. Step headers are clickable (PrimeNG stepper not readonly) and jump forward and back.
3. Next and header clicks (valid or invalid step, forward or back) never call a step hook and never open a dialog.
4. On finish, a failing step rule opens its popup (it stays open), the wizard stops on that step, and the last step's hook is never called.
5. Finishing with steps 1 and 3 invalid → `submit` is not emitted, the active step is 1, the controls of both step 1 and step 3 are `touched`, and step 1's input has focus.
6. (merged into 4)
7. All valid → the host's finish handler is called once, `submit` is emitted exactly once, and the active step is the last one.
    Order: a failed rule on an earlier step wins over invalid fields on a later step (and the host's finish handler is not called); an invalid form on an earlier step wins over a failed rule on a later step; the host's finish handler runs once earlier steps passed and can stop the finish.
8. Next/Back are ignored while `validatingSubmit` is true.
9. A header click during the check cancels it and lands on the clicked step; the header stays on the user's step until then, and the host gets a single `stepChange`.
10. A step reached by header jump can read never-shown steps through `valueOf` / `formOf`.
11. A skipped step that is only valid once set up (drops a required field after its lookup returns) does not block Send, even with a never-ending app timer running (the copy/draft case).
    Also: opening the last step sets the other steps up in the background, Send then reuses them without any new setup or wait, and leaving the last step destroys them (coming back sets them up again).
12. **Regression, linear (default):** Next on an invalid form stays on the step and headers are not clickable; finish with an invalid earlier step does not submit.
13. **Regression, `deferValidation` 'basic':** Next does not run step hooks; finish jumps to a step never opened in this session; finish submits once every step was opened and is valid.

`npm test` currently does not start in this repo because 5 unrelated spec files fail to compile (wrong imported class names). To run only this spec, use a temporary tsconfig that includes just this file:

```bash
ng test --ts-config=<temp tsconfig including only this spec> --include='**/config-stepper.component.spec.ts' --watch=false --browsers=ChromeHeadless
```

### Manual QA (`npm start`, for each of: forum, conference, seminar, accompanying-commercial, accompanying-consumptive)
- [ ] New request: click Next through all steps with empty fields. Navigation is never blocked and no modal appears.
- [ ] Click any step header on the left (e.g. step 6 from step 1, then step 2 from step 6). You land on that step; the pointer cursor shows on hover; Tab + Enter on a header also works.
- [ ] On the last step, click Send. You land on step 1 with the first empty required input focused and red. Go to later invalid steps: their errors are already shown.
- [ ] Fill every field but break one business rule (e.g. halls count ≠ zones, no external speaker, a past start date). Send lands on that step and shows its existing modal.
- [ ] Fill everything correctly. Send shows the confirm dialog, the request is saved, and the summary showed the correct location/city and price before sending.
- [ ] Draft, copy and returned-for-edit routes behave the same way.
- [ ] Save draft still works with invalid steps.
- [ ] The modification and cancellation wizards of one summit service still block Next on invalid data.
- [ ] One exhibition wizard and one meeting **new request** still block Next on invalid data.
- [ ] One meeting **draft** behaves as before this change (free navigation; Send goes to the first step that fails or was not opened).
- [ ] Arabic (RTL) and English: focus and scroll land on the correct input; the wizard looks the same as before.

## 9. Definition of done

- Only the files in §3 and §11 are changed. `git diff --stat` shows nothing under the meeting or exhibition folders and no modification or cancellation file.
- `npm run build` passes, and the new spec passes.
- The manual QA checklist above passes for all five services.

## 10. Rolling out to meetings and exhibitions (later, not part of this change)

The fixes live in the shared stepper, so another wizard gets all of them by opting in. Nothing else in the stepper needs to change.

**Meetings** (`src/features/pages/meting/{workshop,lecture,gathering,internship}`; the route-loaded folder is `meting`, see CLAUDE.md): they already pass `[deferValidation]="isDraft"`.

1. Add `deferValidationMode="full"` next to it. Drafts then get: no bouncing through unopened steps, steps set up before the check, errors on all steps, focus on the first invalid input.
2. To defer validation for new requests too (like summit), change `[deferValidation]="isDraft"` to `[deferValidation]="true"`.
3. `meeting-placement-step` calls `passLocationAndCityToSummary()` in `ngOnDestroy` as a workaround for hooks not running on Next. Hooks do not run on Next in 'full' either, so keep it (or apply the summary fix from §11, which removes the need for it).
4. The meeting summary step reads city/location from localStorage like the summit one did; apply the same display fix as §11 if the stale-city problem shows up.

**Exhibitions** (`src/features/pages/exhibition/**`): they do not use `deferValidation` yet. Add both attributes to the new-request `<config-stepper>`:

```html
[deferValidation]="true"
deferValidationMode="full"
```

**Check per wizard before switching it on:**

- Step forms must be declared in the steps config (`form: fb.group(...)`), so forms exist before a step is opened. Steps without a form in their definition are skipped by the hidden setup.
- Step `beforeNext()` hooks must be safe to run more than once and on a hidden instance (true for the summit steps: they read form values and open dialogs).
- Nothing may rely on a `beforeNext()` side effect while navigating: hooks run only on Send (see the table in §5.1 for how this was checked for summit).
- The last step's `beforeNext()` never runs on finish (same as linear mode).
- Requests that must not be counted as "loading" need the `SKIP_LOADING` context; the check waits on `SpinnerService.loading$`.
- Run the manual QA list in §8 for that wizard, including draft and copy routes with skipped steps.

Once every wizard that uses `deferValidation` is on 'full', the 'basic' mode (`finishDeferred` / `findFirstFailingStep`) can be deleted and 'full' made the only deferred behavior.

## 11. Summary step display (summit only)

Separate from the stepper, the two summit summary steps (`shared-steps/summit-summary-step` and `accompanying-consumptive/steps/accompanying-consumptive-summary`) were changed on request, using the helper `shared-steps/summit-summary-step/summit-summary-display.ts`:

- Values not filled in show `-` (names, dates, total attendees, city). The service fee shows `-` until the attendance numbers are entered; government accounts keep their fixed fee.
- City and venue no longer come blindly from localStorage (`LOCALSTORAGE_ENUM.CITY` / `LOCATION` are never cleared, so they could belong to an earlier request). The stored value is used only if its id matches the request's `fkCityId` / `fkLocationId`; otherwise the name is looked up (`RegionService.getSubLookupByLookupId`, `InformativeService.getCapabilitiesHeadquarters`), or `-` is shown.
