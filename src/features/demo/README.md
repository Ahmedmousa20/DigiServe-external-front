# Demo Components

This folder contains demonstration components showcasing various features and capabilities of the application.

## Structure

```
demo/
├── README.md                          # This file
├── index.ts                          # Barrel exports
├── stepper-demo/                     # Stepper component showcase
│   └── stepper-demo.component.ts
└── wizard-demo/                      # Original wizard implementation
    ├── wizard-demo.component.ts
    ├── wizard-demo.component.html
    ├── wizard-demo.component.scss
    └── steps/                        # Step components
        ├── profile-step/
        ├── attachments-step/
        └── review-step/
```

## Components

### 1. Stepper Demo (`stepper-demo/`)
**Route:** `/stepper-demo`

A comprehensive showcase of the WizardStepperComponent with:
- Beautiful landing page with navigation
- Embedded showcase component
- Quick links to all examples
- Professional UI design

**Features:**
- Links to all stepper examples
- Embedded showcase component
- Responsive design
- Quick navigation

### 2. Wizard Demo (`wizard-demo/`)
**Route:** `/wizard-demo`

The original wizard implementation demonstrating:
- Arabic language support (RTL)
- Vertical stepper orientation
- Conditional step visibility
- Fast-track branching logic
- Form validation and persistence

**Features:**
- Multi-language support
- Dynamic step visibility based on form values
- Conditional branching (fast-track to review)
- Form validation with error handling
- Step-to-step data sharing

## Step Components

The wizard demo includes three example step components:

### ProfileStepComponent
- Form-based step with validation
- Name and email fields
- Checkboxes for controlling flow
- Demonstrates `beforeNext()` hook

### AttachmentsStepComponent
- Conditional step (only shows if `needDocs` is true)
- Document URL input
- Shows how to access previous step data

### ReviewStepComponent
- Non-form step for review
- Displays all collected data
- Edit functionality to go back to previous steps
- Submit action

## Usage

### Import Individual Components

```typescript
import { StepperDemoComponent, WizardDemoComponent } from '@features/demo';
```

### Import Step Components

```typescript
import { 
  ProfileStepComponent, 
  AttachmentsStepComponent, 
  ReviewStepComponent 
} from '@features/demo';
```

### Use in Routes

```typescript
{
  path: 'stepper-demo',
  loadComponent: () => import('@features/demo').then(m => m.StepperDemoComponent)
},
{
  path: 'wizard-demo', 
  loadComponent: () => import('@features/demo').then(m => m.WizardDemoComponent)
}
```

## Access URLs

- **Stepper Demo**: `http://localhost:4200/stepper-demo`
- **Wizard Demo**: `http://localhost:4200/wizard-demo`
- **Stepper Examples**: `http://localhost:4200/stepper-examples`

## Development Guidelines

When adding new demo components:

1. **Create a new folder** for each demo type
2. **Follow the established structure** with component, template, and styles
3. **Add comprehensive examples** that demonstrate real-world usage
4. **Include proper documentation** and comments
5. **Update the index.ts** barrel file
6. **Add routes** in the app routing configuration
7. **Update this README** with the new component information

## Best Practices

- **Keep demos focused** - Each demo should showcase specific functionality
- **Use realistic data** - Examples should reflect real-world scenarios
- **Include error handling** - Show how to handle validation and errors
- **Add visual feedback** - Use loading states, success messages, etc.
- **Make it responsive** - Ensure demos work on all screen sizes
- **Document thoroughly** - Explain the purpose and features of each demo

## Testing

Demo components can be tested like any other Angular component:

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StepperDemoComponent } from './stepper-demo.component';

describe('StepperDemoComponent', () => {
  let component: StepperDemoComponent;
  let fixture: ComponentFixture<StepperDemoComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StepperDemoComponent]
    });
    fixture = TestBed.createComponent(StepperDemoComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```