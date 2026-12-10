# Stepper Examples

This folder contains comprehensive examples demonstrating the capabilities of the WizardStepperComponent.

## Examples Overview

### 1. Basic Example (`basic-example/`)

**File:** `basic-stepper-example.component.ts`

A simple wizard demonstrating:

- Linear navigation with validation
- Form-based steps with reactive forms
- Custom footer with navigation controls
- Step change events and form submission
- Basic error handling and validation messages

**Use this when:** You need a straightforward wizard implementation.

### 2. Navigation Override Example (`navigation-override-example/`)

**File:** `navigation-override-example.component.ts`

Demonstrates advanced navigation customization:

- Custom navigation handlers (onNext, onPrev, onCancel)
- Navigation events with preventDefault capability
- Custom confirmation dialogs
- Navigation logging and analytics
- Auto-save before navigation
- Unsaved changes warnings

**Use this when:** You need to customize navigation behavior or add business logic to navigation.

### 3. Advanced Features Example (`advanced-features-example/`)

**File:** `advanced-features-example.component.ts`

Showcases advanced capabilities:

- Auto-save to localStorage
- Performance metrics and debugging
- Dynamic step visibility based on form values
- Conditional step branching
- Validation caching for performance
- Navigation history tracking
- Debug panel with real-time information
- Async guards and validation

**Use this when:** You need advanced features like auto-save, dynamic navigation, or performance monitoring.

## Showcase Component

### Example Showcase (`showcase/`)

**File:** `example-showcase.component.ts`

A comprehensive showcase that displays all examples in a tabbed interface with:

- Navigation between examples
- Feature descriptions for each example
- Responsive design
- Clean, professional UI

**Use this when:** You want to see all examples in one place or demonstrate the stepper capabilities.

## Usage

### Import Individual Examples

```typescript
import { BasicStepperExampleComponent } from '@shared/components/stepper/examples';
import { NavigationOverrideExampleComponent } from '@shared/components/stepper/examples';
import { AdvancedFeaturesExampleComponent } from '@shared/components/stepper/examples';
```

### Import Showcase

```typescript
import { ExampleShowcaseComponent } from '@shared/components/stepper/examples';

@Component({
  template: `<stepper-example-showcase></stepper-example-showcase>`,
})
export class MyComponent {}
```

### Import All Examples

```typescript
import * as StepperExamples from '@shared/components/stepper/examples';
```

## File Structure

```
examples/
├── README.md                           # This file
├── index.ts                           # Barrel exports
├── basic-example/
│   └── basic-stepper-example.component.ts
├── navigation-override-example/
│   └── navigation-override-example.component.ts
├── advanced-features-example/
│   └── advanced-features-example.component.ts
└── showcase/
    └── example-showcase.component.ts
```

## Development Guidelines

When adding new examples:

1. **Create a new folder** for each example type
2. **Use descriptive names** that clearly indicate the example's purpose
3. **Include comprehensive comments** explaining the demonstrated features
4. **Add the example to the showcase** component
5. **Update the index.ts** barrel file
6. **Document the example** in this README

## Best Practices

- **Keep examples focused** - Each example should demonstrate specific features
- **Use realistic scenarios** - Examples should reflect real-world use cases
- **Include error handling** - Show how to handle common error scenarios
- **Add visual feedback** - Use loading states, success messages, etc.
- **Make it responsive** - Ensure examples work on different screen sizes
- **Comment thoroughly** - Explain why certain approaches are used

## Testing

Each example component is standalone and can be tested independently:

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasicStepperExampleComponent } from './basic-stepper-example.component';

describe('BasicStepperExampleComponent', () => {
  let component: BasicStepperExampleComponent;
  let fixture: ComponentFixture<BasicStepperExampleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BasicStepperExampleComponent],
    });
    fixture = TestBed.createComponent(BasicStepperExampleComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```
