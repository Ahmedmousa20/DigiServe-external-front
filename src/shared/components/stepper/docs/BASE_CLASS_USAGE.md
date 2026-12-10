# BaseStepperHostComponent Usage Guide

The `BaseStepperHostComponent` provides all the common functionality needed for stepper host components, eliminating boilerplate code and ensuring consistency.

## Before vs After

### Before (Manual Implementation)

```typescript
@Component({...})
export class MyWizardComponent implements OnInit {
  steps = MY_STEPS;
  currentStepIndex = 0;
  totalSteps = 0;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.totalSteps = this.steps.length;
  }

  onStepChange(event: any) {
    this.currentStepIndex = event.index;
    console.log(`Navigated to step: ${event.id}`);
  }

  onSubmit(data: Record<string, unknown>) {
    console.log('Wizard completed:', data);
    this.router.navigate(['/success']);
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }

  onSaveDraft(): void {
    console.log('Draft saved');
  }

  isFirstStep(): boolean {
    return this.currentStepIndex === 0;
  }

  isLastStep(): boolean {
    return this.currentStepIndex === this.totalSteps - 1;
  }

  getNextButtonLabel(): string {
    return this.isLastStep() ? 'Submit' : 'Next';
  }

  // ... more boilerplate
}
```

### After (Using Base Class)

```typescript
@Component({
  selector: 'my-wizard',
  imports: [ConfigStepperComponent, StepperFooterComponent],
  template: `
    <config-stepper
      #stepper
      [steps]="steps"
      [linear]="linear"
      [orientation]="orientation"
      [autoSaveKey]="autoSaveKey"
      (stepChange)="onStepChange($event)"
      (submit)="onSubmit($event)"
    >
      <stepper-footer
        [isFirstStep]="isFirstStep()"
        [isLastStep]="isLastStep()"
        [nextLabel]="getNextButtonLabel()"
        (cancel)="onCancel()"
        (saveDraft)="onSaveDraft()"
        (previous)="prev()"
        (next)="next()"
      >
      </stepper-footer>
    </config-stepper>
  `,
})
export class MyWizardComponent extends BaseStepperHostComponent {
  steps = MY_STEPS;

  constructor(router: Router) {
    super(router);
    this.autoSaveKey = 'my-wizard';
  }

  protected override onSubmitHandler(data: Record<string, unknown>): void {
    console.log('Wizard completed:', data);
    this.router.navigate(['/success']);
  }

  protected override getFinalButtonLabel(): string {
    return 'Submit';
  }
}
```

## Key Benefits

1. **90% Less Boilerplate** - No need to implement common stepper logic
2. **Consistent Behavior** - All steppers behave the same way
3. **Type Safety** - Proper TypeScript inheritance and method signatures
4. **Extensible** - Override only what you need to customize
5. **Reusable Footer** - Consistent button layout and styling

## Available Hooks

### Required Overrides

- `onSubmitHandler(data)` - Handle final submission

### Optional Overrides

- `onInit()` - Custom initialization logic
- `onStepChanged(event)` - Custom step change handling
- `onCancelHandler()` - Custom cancel behavior (default: navigate to '/')
- `onSaveDraftHandler()` - Custom save draft logic
- `getFinalButtonLabel()` - Custom final button text (default: 'إرسال')
- `getNextStepLabel()` - Custom next button text (default: 'التالي')
- `getPreviousButtonLabel()` - Custom previous button text (default: 'السابق')

## Configuration Properties

Set these in your constructor:

```typescript
constructor(router: Router) {
  super(router);
  this.linear = true;                    // Enable linear navigation
  this.orientation = 'vertical';         // Layout orientation
  this.autoSaveKey = 'my-wizard';       // Auto-save key
  this.debug = false;                   // Debug mode
}
```

## Utility Methods Available

- `isFirstStep()` - Check if on first step
- `isLastStep()` - Check if on last step
- `next()` - Go to next step
- `prev()` - Go to previous step
- `goTo(idOrIndex)` - Navigate to specific step
- `getCurrentStep()` - Get current step definition
- `getStepById(id)` - Find step by ID
- `getStepIndex(id)` - Get step index by ID

## Template Structure

Use this template pattern:

```html
<config-stepper
  #stepper
  [steps]="steps"
  [linear]="linear"
  [orientation]="orientation"
  [autoSaveKey]="autoSaveKey"
  [debug]="debug"
  (stepChange)="onStepChange($event)"
  (navigationBlocked)="onNavigationBlocked($event)"
  (navigationError)="onNavigationError($event)"
  (submit)="onSubmit($event)"
>
  <!-- Your custom header content here -->

  <!-- Use the reusable footer -->
  <stepper-footer
    [isFirstStep]="isFirstStep()"
    [isLastStep]="isLastStep()"
    [nextLabel]="getNextButtonLabel()"
    (cancel)="onCancel()"
    (saveDraft)="onSaveDraft()"
    (previous)="prev()"
    (next)="next()"
  >
  </stepper-footer>
</config-stepper>
```

This approach ensures consistency across all stepper implementations while allowing for customization where needed.
