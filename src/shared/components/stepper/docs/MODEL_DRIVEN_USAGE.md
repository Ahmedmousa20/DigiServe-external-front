# Model-Driven Stepper Usage

## Overview

The `ConfigStepperComponent` now supports **per-step model-driven mode** where each step can have its own model that implements the `ModelStepperCompatible` interface. The stepper will automatically:

- Build forms from the step's model
- Handle step-specific form configuration
- Auto-save the model on submission
- Manage draft data with localStorage

## Usage

### Traditional Mode (unchanged)
```typescript
<config-stepper [steps]="manualSteps"></config-stepper>
```

### Per-Step Model-Driven Mode (new)
```typescript
// In your step configuration
const steps = defineSteps([
  {
    id: 'license-type',
    label: 'نوع الرخصة',
    component: LicenseTypeStepComponent,
    requireValidForm: true,
    model: workshop.getStepModel('license-type'), // Type-safe!
    prime: { icon: 'pi pi-id-card', badge: '1' }
  },
  // ... more steps
]);

<config-stepper [steps]="steps" (submit)="onSubmit($event)"></config-stepper>
```

## Example Implementation

```typescript
// Step configuration with model support
const steps = defineSteps([
  {
    id: 'user-info',
    label: 'User Information',
    component: UserInfoStepComponent,
    requireValidForm: true,
    model: userModel, // Must implement ModelStepperCompatible
    prime: { icon: 'pi pi-user', badge: '1' }
  },
  {
    id: 'preferences',
    label: 'Preferences',
    component: PreferencesStepComponent,
    requireValidForm: true,
    model: preferencesModel,
    prime: { icon: 'pi pi-cog', badge: '2' }
  }
]);

// Component - minimal code!
@Component({
  template: `
    <config-stepper
      [steps]="steps"
      [autoSaveKey]="'user-registration'"
      [orientation]="'vertical'"
      (submit)="onSubmit($event)">
    </config-stepper>
  `
})
export class RegistrationComponent {
  steps = defineSteps([...]);

  onSubmit(result: any) {
    // Models are already saved automatically!
    this.router.navigate(['/success']);
  }
}
```

## Model Requirements

### StepDefinition Interface
```typescript
interface StepDefinition {
  // ... existing properties
  model?: ModelStepperCompatible; // New optional property
}
```

### ModelStepperCompatible Interface
```typescript
interface ModelStepperCompatible {
  buildForm(): Record<string, any>;
  save(): Observable<any>;
  saveDraft?(): Observable<any>; // Optional
}
```

### Model Implementation
```typescript
export class UserModel implements ModelStepperCompatible {
  // ... properties

  buildForm(): Record<string, any> {
    return {
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]]
    };
  }

  save(): Observable<any> {
    return this.http.post('/api/users', this);
  }

  saveDraft?(): Observable<any> {
    return this.http.post('/api/users/draft', this);
  }
}
```

## Benefits

✅ **Perfect Type Safety**: TypeScript enforces the ModelStepperCompatible interface  
✅ **Per-Step Models**: Each step can have its own focused model slice  
✅ **Zero Boilerplate**: Just call `workshop.getStepModel(stepId)`  
✅ **Automatic Form Building**: Forms built from step-specific model methods  
✅ **Built-in Save Logic**: Model.save() called automatically on submission  
✅ **Draft Management**: Auto-save to localStorage  
✅ **Backward Compatible**: Existing steppers continue to work unchanged  

## Comparison

### Before (Manual Configuration)
```typescript
// Manual form building - lots of boilerplate
const steps = defineSteps([
  {
    id: 'user-info',
    label: 'User Info',
    component: UserInfoStepComponent,
    requireValidForm: true,
    form: fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]]
    }), // Manual form creation
    // ... more manual config
  }
]);
```

### After (Model-Driven)
```typescript
// Clean and automatic!
const steps = defineSteps([
  {
    id: 'user-info',
    label: 'User Info',
    component: UserInfoStepComponent,
    requireValidForm: true,
    model: userModel, // Automatic form building and saving!
    prime: { icon: 'pi pi-user', badge: '1' }
  }
]);
```

This approach gives you the best of both worlds - the power of model-driven development with perfect type safety and minimal boilerplate!