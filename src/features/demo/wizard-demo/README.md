# Model-Driven Wizard Demo

This demo showcases the model-driven approach to the stepper component, where each step can be backed by a model that implements the `ModelStepperCompatible` interface.

## Key Features

### 1. Model-Driven Forms
- Each step can have an associated model that automatically builds the form
- Models implement `ModelStepperCompatible` interface with `buildForm()` method
- Forms are automatically injected into step components

### 2. Automatic Data Management
- Models handle data persistence and validation
- Support for both `save()` and `saveDraft()` operations
- Automatic form-to-model data synchronization

### 3. Type Safety
- Strong typing for model data interfaces
- Type-safe form building and validation
- Compile-time checks for model compatibility

## Usage Example

```typescript
// 1. Create a model
@Injectable()
export class ProfileModel implements ModelStepperCompatible {
  buildForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  save(): Observable<any> {
    // Save logic here
    return this.http.post('/api/profile', this.data);
  }
}

// 2. Use in step definition
{
  id: 'profile',
  label: 'Profile',
  component: ProfileStepComponent,
  model: this.profileModel, // Automatic form building and injection
  requireValidForm: true
}

// 3. Step component receives the form automatically
export class ProfileStepComponent implements FormWizardStepComponent {
  stepper!: StepperApi;
  form!: FormGroup; // Automatically injected by stepper
}
```

## Benefits

- **Reduced Boilerplate**: No need to manually create forms in each step component
- **Centralized Logic**: Business logic and validation rules are centralized in models
- **Reusability**: Models can be reused across different steppers or forms
- **Testability**: Models can be easily unit tested in isolation
- **Type Safety**: Strong typing throughout the entire flow