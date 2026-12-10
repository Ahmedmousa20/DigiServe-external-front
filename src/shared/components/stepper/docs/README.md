# ConfigStepper Component

A powerful, type-safe Angular stepper component with PrimeNG integration. Designed for complex wizard flows with dynamic navigation, form validation, and enhanced user experience features.

## Features

- **Type-Safe Configuration** - Strongly typed step definitions with compile-time safety
- **Dynamic Navigation** - Conditional step visibility and branching logic
- **Form Integration** - Seamless Reactive Forms support with persistence across navigation
- **Validation System** - Comprehensive form validation with custom guards and hooks
- **Auto-Save** - Automatic progress persistence to localStorage
- **Error Handling** - Enhanced error reporting and recovery mechanisms
- **Performance** - Validation caching and navigation metrics
- **PrimeNG Integration** - Beautiful UI with horizontal/vertical orientations
- **Accessibility** - ARIA support and keyboard navigation

## Quick Start

### 1. Define Your Steps

```typescript
import { defineSteps } from './stepper.types';

export const WIZARD_STEPS = defineSteps([
  {
    id: 'profile',
    label: 'Profile Information',
    component: ProfileStepComponent,
    requireValidForm: true,
    prime: { icon: 'pi pi-user', badge: '1' }
  },
  {
    id: 'preferences',
    label: 'Preferences',
    component: PreferencesStepComponent,
    visible: (get) => get.value<{ needsPrefs: boolean }>('profile')?.needsPrefs,
    prime: { icon: 'pi pi-cog', badge: '2' }
  },
  {
    id: 'review',
    label: 'Review & Submit',
    component: ReviewStepComponent,
    prime: { icon: 'pi pi-check', badge: '3' }
  }
] as const);
```

### 2. Create Step Components

```typescript
@Component({
  selector: 'profile-step',
  template: `
    <form [formGroup]="form">
      <div class="field">
        <label>Name *</label>
        <input formControlName="name" placeholder="Enter your name">
        <small *ngIf="form.get('name')?.invalid && form.get('name')?.touched" class="error">
          Name is required
        </small>
      </div>
    </form>
  `
})
export class ProfileStepComponent implements FormWizardStepComponent {
  form: FormGroup;
  stepper!: StepperApi; // Injected by ConfigStepper

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      needsPrefs: [false]
    });
  }

  buildForm(): FormGroup {
    return this.form;
  }

  async beforeNext(): Promise<boolean> {
    // Custom validation before proceeding
    const name = this.form.get('name')?.value?.trim();
    if (!name) {
      alert('Please enter your name');
      return false;
    }
    return true;
  }

  onShown(): void {
    // Called when step becomes active
    setTimeout(() => {
      const input = document.querySelector('input[formControlName="name"]') as HTMLInputElement;
      input?.focus();
    }, 100);
  }
}
```

### 3. Use the Stepper

```typescript
@Component({
  selector: 'my-wizard',
  template: `
    <config-stepper 
      #stepper
      [steps]="steps"
      [debug]="isDev"
      [autoSaveKey]="'my-wizard'"
      [linear]="true"
      (stepChange)="onStepChange($event)"
      (navigationBlocked)="onNavigationBlocked($event)"
      (submit)="onSubmit($event)">
      
      <!-- Custom Footer -->
      <div stepper-footer class="flex justify-between p-4">
        <button 
          type="button" 
          class="btn outline"
          (click)="stepper.prev()"
          [disabled]="!canGoPrev">
          Previous
        </button>
        <button 
          type="button" 
          class="btn solid"
          (click)="stepper.next()">
          {{ getNextLabel() }}
        </button>
      </div>
    </config-stepper>
  `
})
export class MyWizardComponent {
  steps = WIZARD_STEPS;
  isDev = !environment.production;
  canGoPrev = true;

  onStepChange(event: { id: string; index: number; direction: 'forward' | 'backward' }) {
    console.log(`Navigated ${event.direction} to step: ${event.id}`);
  }

  onNavigationBlocked(event: { from: string; to: string; reason: string; details?: string }) {
    console.warn('Navigation blocked:', event);
    // Show user-friendly error message
  }

  onSubmit(data: Record<string, unknown>) {
    console.log('Wizard completed with data:', data);
    // Process submission
  }

  getNextLabel(): string {
    return 'Continue';
  }
}
```

## Configuration

### Input Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `steps` | `ReadonlyArray<StepDefinition>` | **required** | Array of step definitions |
| `linear` | `boolean` | `true` | Enable linear navigation (forward validation) |
| `deferValidation` | `boolean` | `false` | Defer all step validation to the final submit: "Next" and header clicks never block, and the step headers become clickable |
| `deferValidationMode` | `'basic' \| 'full'` | `'basic'` | Only with `deferValidation`. `'basic'`: on submit, jump to the first step that fails or was not opened in this session. `'full'` (recommended for new usages): on submit, set up every step out of sight and wait for its data, then go straight to the first invalid step (errors on all steps, first invalid input focused) or to the step whose own rule failed. Step `beforeNext` hooks and their dialogs run only in that submit check, never on "Next". See `docs/specs/summit-new-request-submit-validation.md` (§5 design, §10 how to enable it in another wizard) |
| `startAt` | `number \| string` | `undefined` | Initial step (index or ID) |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | UI layout orientation |
| `showBreadcrumb` | `boolean` | `false` | Show breadcrumb navigation |
| `headerClickable` | `boolean` | `true` | Allow header clicks for navigation |
| `debug` | `boolean` | `false` | Enable debug logging |
| `autoSaveKey` | `string` | `undefined` | localStorage key for auto-save |
| `asyncTimeout` | `number` | `10000` | Timeout for async operations (ms) |
| `onNext` | `NavigationHandler` | `undefined` | Custom next handler (return false to prevent) |
| `onPrev` | `NavigationHandler` | `undefined` | Custom previous handler (return false to prevent) |
| `onCancel` | `CancelHandler` | `undefined` | Custom cancel handler |

### Output Events

| Event | Payload | Description |
|-------|---------|-------------|
| `stepChange` | `{ id: string; index: number; direction: 'forward' \| 'backward' }` | Step navigation completed |
| `submit` | `Record<string, unknown>` | Wizard completion with all form data |
| `navigationBlocked` | `{ from: string; to: string; reason: string; details?: string }` | Navigation prevented by validation/guards |
| `navigationError` | `{ step: string; error: Error; phase: string }` | Error during navigation |
| `autoSaved` | `{ stepId: string; data: unknown }` | Form data auto-saved |
| `beforeNext` | `{ currentStep: string; nextStep: string \| null; preventDefault: () => void }` | Before next navigation (can prevent) |
| `beforePrev` | `{ currentStep: string; prevStep: string \| null; preventDefault: () => void }` | Before previous navigation (can prevent) |
| `cancelRequested` | `{ currentStep: string }` | Cancel button clicked |

## Step Definition

```typescript
interface StepDefinition {
  // Core Properties
  id: string;                           // Unique identifier
  label: string;                        // Display name
  component: Type<WizardStepComponent>; // Angular component

  // Visibility & Flow
  visible?: (get: StepAccessor) => boolean;           // Dynamic visibility
  completed?: (get: StepAccessor) => boolean;         // Completion status
  nextId?: (get: StepAccessor) => string | null;      // Branching logic

  // Guards & Hooks
  canEnter?: (get: StepAccessor) => GuardResult;      // Entry guard
  canLeave?: (get: StepAccessor) => GuardResult;      // Exit guard
  onEnter?: (get: StepAccessor) => VoidMaybeAsync;    // Entry hook
  onLeave?: (get: StepAccessor) => VoidMaybeAsync;    // Exit hook

  // Form Validation
  requireValidForm?: boolean;           // Require valid form to proceed
  markAllOnInvalidNext?: boolean;       // Mark all controls as touched on invalid
  scrollToFirstError?: boolean;         // Auto-scroll to first error

  // UI Customization
  nextLabel?: string;                   // Custom "Next" button text
  prevLabel?: string;                   // Custom "Previous" button text
  prime?: PrimeStepUi;                 // PrimeNG-specific styling
}
```

## Component Contracts

### WizardStepComponent (Basic)

```typescript
interface WizardStepComponent {
  stepper: StepperApi;                  // Injected navigation API
  onShown?(): void;                     // Called when step becomes active
  isValid?(): GuardResult;              // Custom validation for non-form steps
}
```

### FormWizardStepComponent (Form-based)

```typescript
interface FormWizardStepComponent extends WizardStepComponent {
  form: FormGroup;                      // Reactive form instance
  buildForm?(): FormGroup;              // Lazy form factory
  beforeNext?(): GuardResult;           // Pre-navigation hook
}
```

## StepperApi (Injected into Steps)

### Navigation Methods
```typescript
stepper.goTo('step-id');              // Navigate to specific step
stepper.next();                       // Go to next step
stepper.prev();                       // Go to previous step
```

### Data Access
```typescript
const form = stepper.formOf('profile');           // Get step's form
const data = stepper.valueOf<Profile>('profile'); // Get step's data (typed)
const all = stepper.allValues();                  // Get all step data
```

### Enhanced Methods
```typescript
const isValid = await stepper.isStepValid('profile');     // Check validity (cached)
const canGo = await stepper.canNavigateTo('review');      // Check navigation permission
const history = stepper.getNavigationHistory();           // Get visit history
const metrics = stepper.getMetrics();                     // Get performance data

stepper.complete('profile');                              // Mark step complete
stepper.saveProgress();                                   // Manual save
stepper.invalidateCache('profile');                       // Clear validation cache
```

## Navigation Customization

The stepper provides multiple ways to customize or extend navigation behavior:

### Method 1: Input Handlers (Recommended)

Use input properties to add custom logic before default navigation:

```typescript
@Component({
  template: `
    <wizard-stepper 
      [steps]="steps"
      [onNext]="customNextHandler"
      [onPrev]="customPrevHandler"
      [onCancel]="customCancelHandler">
    </wizard-stepper>
  `
})
export class MyWizardComponent {
  // Custom next handler - called before default navigation
  customNextHandler: NavigationHandler = async (currentStep, nextStep) => {
    // Add your custom logic here
    console.log(`Navigating from ${currentStep} to ${nextStep}`);
    
    // Auto-save before proceeding
    await this.autoSave(currentStep);
    
    // Show confirmation for certain transitions
    if (currentStep === 'payment' && nextStep === 'review') {
      const confirmed = await this.showConfirmation('Proceed to review?');
      if (!confirmed) return false; // Prevent navigation
    }
    
    return true; // Allow default navigation
  };

  // Custom previous handler
  customPrevHandler: NavigationHandler = async (currentStep, prevStep) => {
    // Warn about unsaved changes
    if (this.hasUnsavedChanges(currentStep)) {
      return await this.showConfirmation('You have unsaved changes. Continue?');
    }
    return true;
  };

  // Custom cancel handler
  customCancelHandler: CancelHandler = async (currentStep) => {
    // Show confirmation dialog
    const confirmed = await this.showConfirmation('Cancel wizard?');
    if (confirmed) {
      this.router.navigate(['/dashboard']);
    }
  };
}
```

### Method 2: Output Events

Use output events to intercept navigation and prevent default behavior:

```typescript
@Component({
  template: `
    <wizard-stepper 
      [steps]="steps"
      (beforeNext)="onBeforeNext($event)"
      (beforePrev)="onBeforePrev($event)"
      (cancelRequested)="onCancelRequested($event)">
    </wizard-stepper>
  `
})
export class MyWizardComponent {
  onBeforeNext(event: { currentStep: string; nextStep: string | null; preventDefault: () => void }) {
    // Prevent navigation under certain conditions
    if (event.currentStep === 'payment' && !this.isPaymentValid()) {
      event.preventDefault();
      this.showError('Please complete payment information');
      return;
    }
    
    // Log analytics
    this.analytics.track('wizard_step_next', {
      from: event.currentStep,
      to: event.nextStep
    });
  }

  onBeforePrev(event: { currentStep: string; prevStep: string | null; preventDefault: () => void }) {
    // Custom logic for going back
    if (event.currentStep === 'review') {
      // Maybe clear some cached data
      this.clearReviewCache();
    }
  }

  onCancelRequested(event: { currentStep: string }) {
    // Handle cancel with custom UI
    this.showCancelDialog = true;
  }
}
```

### Method 3: Step-Level Hooks

Use existing step-level hooks for fine-grained control:

```typescript
const steps = defineSteps([
  {
    id: 'payment',
    label: 'Payment',
    component: PaymentStepComponent,
    beforeNext: async () => {
      // Step-specific validation
      const isValid = await validatePayment();
      if (!isValid) {
        showError('Payment validation failed');
        return false;
      }
      return true;
    },
    canLeave: (get) => {
      // Prevent leaving if payment is processing
      const payment = get.value<{ processing: boolean }>('payment');
      return !payment?.processing;
    }
  }
]);
```

### Method 4: Custom Navigation Methods

Access the stepper API directly for complete control:

```typescript
@Component({
  template: `
    <wizard-stepper #stepper [steps]="steps">
      <div stepper-footer>
        <button (click)="customNext(stepper)">Custom Next</button>
        <button (click)="customPrev(stepper)">Custom Previous</button>
        <button (click)="customCancel(stepper)">Custom Cancel</button>
      </div>
    </wizard-stepper>
  `
})
export class MyWizardComponent {
  async customNext(stepper: any) {
    // Your custom logic
    const currentStep = stepper.getCurrentStep();
    
    // Validate current step
    const isValid = await stepper.isStepValid(currentStep.id);
    if (!isValid) {
      this.showError('Please fix validation errors');
      return;
    }
    
    // Custom business logic
    await this.processStepData(currentStep.id);
    
    // Proceed with navigation
    stepper.next();
  }

  async customPrev(stepper: any) {
    // Save current state before going back
    await this.saveCurrentState();
    stepper.prev();
  }

  async customCancel(stepper: any) {
    // Show custom cancel flow
    const result = await this.showCancelOptions();
    if (result === 'save-and-exit') {
      await this.saveProgress();
      this.router.navigate(['/dashboard']);
    } else if (result === 'discard') {
      stepper.reset(true); // Clear localStorage
      this.router.navigate(['/dashboard']);
    }
  }
}
```

## Advanced Usage

### Dynamic Branching

```typescript
{
  id: 'payment',
  label: 'Payment Method',
  component: PaymentStepComponent,
  nextId: (get) => {
    const method = get.value<{ type: string }>('payment')?.type;
    switch (method) {
      case 'credit': return 'credit-card';
      case 'paypal': return 'paypal-auth';
      case 'bank': return 'bank-transfer';
      default: return 'review';
    }
  }
}
```

### Conditional Visibility

```typescript
{
  id: 'shipping',
  label: 'Shipping Address',
  component: ShippingStepComponent,
  visible: (get) => {
    const order = get.value<{ needsShipping: boolean }>('order');
    return order?.needsShipping ?? false;
  }
}
```

### Async Guards

```typescript
{
  id: 'verification',
  label: 'Identity Verification',
  component: VerificationStepComponent,
  canEnter: async (get) => {
    const profile = get.value<{ email: string }>('profile');
    if (!profile?.email) return false;
    
    // Check if email is verified
    const response = await fetch(`/api/verify-email/${profile.email}`);
    return response.ok;
  }
}
```

### Auto-Save

```typescript
// Enable auto-save
<config-stepper [autoSaveKey]="'user-onboarding'">

// Handle auto-save events
onAutoSaved(event: { stepId: string; data: unknown }) {
  this.toast.show('Progress saved automatically');
}

// Manual save/load
saveProgress() {
  this.stepper.saveProgress();
}

loadSavedData() {
  const loaded = this.stepper.loadProgress();
  if (loaded) {
    this.toast.show('Previous progress restored');
  }
}
```

## Error Handling

### Navigation Blocked

```typescript
onNavigationBlocked(event: NavigationBlockedEvent) {
  const messages = {
    validation: 'Please fix the form errors before continuing',
    guard: 'You cannot access this step yet',
    hook: 'Step validation failed'
  };
  
  this.toast.error(messages[event.reason] || 'Cannot proceed');
}
```

### Navigation Errors

```typescript
onNavigationError(event: NavigationErrorEvent) {
  console.error('Navigation failed:', event.error);
  
  if (event.error.message.includes('timeout')) {
    this.toast.error('Operation timed out. Please try again.');
  } else {
    this.toast.error('An unexpected error occurred.');
  }
}
```

## Performance & Debugging

### Debug Mode

```typescript
// Enable in development
<config-stepper [debug]="!environment.production">
```

### Performance Metrics

```typescript
showPerformanceStats() {
  const metrics = this.stepper.getMetrics();
  console.log({
    totalNavigations: metrics.navigationCount,
    averageTime: `${metrics.averageNavigationTime.toFixed(2)}ms`,
    slowestNavigation: `${metrics.slowestNavigation.toFixed(2)}ms`,
    cacheHitRate: `${(metrics.validationCacheHits / metrics.navigationCount * 100).toFixed(1)}%`
  });
}
```

## Styling

### CSS Custom Properties

```css
.config-stepper {
  --stepper-primary-color: #0ea66c;
  --stepper-border-color: #2a3642;
  --stepper-background: #0e1620;
  --stepper-text-color: #e8eef5;
}
```

### Orientation Styles

```scss
// Horizontal (default)
.config-stepper[data-orientation="horizontal"] {
  .config-stepper__header {
    border-bottom: 1px solid var(--stepper-border-color);
  }
}

// Vertical sidebar
.config-stepper[data-orientation="vertical"] {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 1.5rem;
}
```

## Best Practices

1. **Step Organization** - Keep steps focused on single concerns
2. **Form Management** - Use `buildForm()` for lazy initialization
3. **Performance** - Enable validation caching for expensive operations
4. **Error Handling** - Always handle `navigationBlocked` events
5. **Accessibility** - Use semantic HTML and proper ARIA labels

## Migration from v1.x

### StepChange Event
```typescript
// Before
onStepChange(event: { id: string; index: number }) {
  // Handle step change
}

// After
onStepChange(event: { id: string; index: number; direction: 'forward' | 'backward' }) {
  // Handle step change with direction
}
```

### Enhanced Error Handling
```typescript
// Add new event handlers
<config-stepper 
  (navigationBlocked)="onBlocked($event)"
  (navigationError)="onError($event)">
```

## License

MIT License - Built with ❤️ for Angular developers.