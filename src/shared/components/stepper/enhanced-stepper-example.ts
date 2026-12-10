/**
 * Enhanced stepper example - now redirects to the comprehensive showcase
 * 
 * @deprecated Use ExampleShowcaseComponent instead for comprehensive examples
 */

import { Component } from '@angular/core';
import { ExampleShowcaseComponent } from './examples/showcase/example-showcase.component';

@Component({
  selector: 'enhanced-stepper-example',
  standalone: true,
  imports: [ExampleShowcaseComponent],
  template: `
    <stepper-example-showcase></stepper-example-showcase>
  `
})
export class EnhancedStepperExampleComponent {
  // This component now serves as a simple wrapper to the comprehensive showcase
}