/**
 * Showcase component that demonstrates all stepper examples
 */

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BasicStepperExampleComponent } from '../basic-example/basic-stepper-example.component';
import { NavigationOverrideExampleComponent } from '../navigation-override-example/navigation-override-example.component';
import { AdvancedFeaturesExampleComponent } from '../advanced-features-example/advanced-features-example.component';

@Component({
  selector: 'stepper-example-showcase',
  standalone: true,
  imports: [
    CommonModule,
    BasicStepperExampleComponent,
    NavigationOverrideExampleComponent,
    AdvancedFeaturesExampleComponent
  ],
  template: `
    <div class="showcase-container">
      <header class="showcase-header">
        <h1>Wizard Stepper Examples</h1>
        <p>Comprehensive examples demonstrating the capabilities of the WizardStepperComponent</p>
        
        <nav class="example-nav">
          <button 
            *ngFor="let example of examples; let i = index"
            class="nav-button"
            [class.active]="activeExample === i"
            (click)="setActiveExample(i)">
            {{ example.title }}
          </button>
        </nav>
      </header>

      <main class="showcase-content">
        <div class="example-info">
          <h2>{{ examples[activeExample].title }}</h2>
          <p>{{ examples[activeExample].description }}</p>
          
          <div class="features-list">
            <h4>Features Demonstrated:</h4>
            <ul>
              <li *ngFor="let feature of examples[activeExample].features">
                {{ feature }}
              </li>
            </ul>
          </div>
        </div>

        <div class="example-container">
          <basic-stepper-example *ngIf="activeExample === 0"></basic-stepper-example>
          <navigation-override-example *ngIf="activeExample === 1"></navigation-override-example>
          <advanced-features-example *ngIf="activeExample === 2"></advanced-features-example>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .showcase-container {
      min-height: 100vh;
      background: var(--bg-soft-gray);
    }
    
    :host-context(.dark) .showcase-container {
      background: var(--bg-dark);
    }
    
    .showcase-header {
      background: var(--bg-white);
      padding: 2rem;
      border-bottom: 1px solid var(--border-light);
      text-align: center;
    }
    
    :host-context(.dark) .showcase-header {
      background: var(--bg-surface-dark);
      border-bottom-color: var(--border-dark);
    }
    
    .showcase-header h1 {
      margin: 0 0 0.5rem 0;
      color: var(--color-onyx);
    }
    
    :host-context(.dark) .showcase-header h1 {
      color: var(--color-white);
    }
    
    .showcase-header p {
      margin: 0 0 2rem 0;
      color: var(--color-slate);
      font-size: 1.1rem;
    }
    
    :host-context(.dark) .showcase-header p {
      color: var(--color-slate-light);
    }
    
    .example-nav {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    
    .nav-button {
      padding: 0.75rem 1.5rem;
      border: 2px solid var(--border-light);
      background: var(--bg-white);
      color: var(--color-onyx);
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s ease;
    }
    
    :host-context(.dark) .nav-button {
      border-color: var(--border-dark);
      background: var(--bg-surface-dark);
      color: var(--color-white);
    }
    
    .nav-button:hover {
      border-color: var(--bg-royal);
      background: var(--bg-ice-blue);
    }
    
    :host-context(.dark) .nav-button:hover {
      border-color: var(--bg-forest-green);
      background: var(--bg-forest-dark);
    }
    
    .nav-button.active {
      border-color: var(--bg-royal);
      background: var(--bg-royal);
      color: var(--color-white);
    }
    
    :host-context(.dark) .nav-button.active {
      border-color: var(--bg-forest-green);
      background: var(--bg-forest-green);
    }
    
    .showcase-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }
    
    .example-info {
      background: var(--bg-white);
      padding: 2rem;
      border-radius: 8px;
      margin-bottom: 2rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      border: 1px solid var(--border-light);
    }
    
    :host-context(.dark) .example-info {
      background: var(--bg-surface-dark);
      border-color: var(--border-dark);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    }
    
    .example-info h2 {
      margin: 0 0 1rem 0;
      color: var(--color-onyx);
    }
    
    :host-context(.dark) .example-info h2 {
      color: var(--color-white);
    }
    
    .example-info p {
      margin: 0 0 1.5rem 0;
      color: var(--color-slate);
      line-height: 1.6;
    }
    
    :host-context(.dark) .example-info p {
      color: var(--color-slate-light);
    }
    
    .features-list h4 {
      margin: 0 0 0.5rem 0;
      color: var(--color-onyx);
    }
    
    :host-context(.dark) .features-list h4 {
      color: var(--color-white);
    }
    
    .features-list ul {
      margin: 0;
      padding-left: 1.5rem;
    }
    
    .features-list li {
      margin-bottom: 0.25rem;
      color: var(--color-slate);
    }
    
    :host-context(.dark) .features-list li {
      color: var(--color-slate-light);
    }
    
    .example-container {
      background: var(--bg-white);
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      border: 1px solid var(--border-light);
    }
    
    :host-context(.dark) .example-container {
      background: var(--bg-surface-dark);
      border-color: var(--border-dark);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    }
    
    @media (max-width: 768px) {
      .showcase-content {
        padding: 1rem;
      }
      
      .example-nav {
        flex-direction: column;
        align-items: center;
      }
      
      .nav-button {
        width: 100%;
        max-width: 300px;
      }
    }
  `]
})
export class ExampleShowcaseComponent {
  activeExample = 0;

  examples = [
    {
      title: 'Basic Stepper',
      description: 'A simple wizard with form validation and linear navigation. Perfect for getting started with the stepper component.',
      features: [
        'Linear navigation with validation',
        'Form-based steps with reactive forms',
        'Custom footer with navigation controls',
        'Step change events and form submission',
        'Basic error handling and validation messages'
      ]
    },
    {
      title: 'Navigation Override',
      description: 'Demonstrates how to customize navigation behavior with custom handlers, events, and cancel logic.',
      features: [
        'Custom navigation handlers (onNext, onPrev, onCancel)',
        'Navigation events with preventDefault capability',
        'Custom confirmation dialogs',
        'Navigation logging and analytics',
        'Auto-save before navigation',
        'Unsaved changes warnings'
      ]
    },
    {
      title: 'Advanced Features',
      description: 'Showcases advanced capabilities including auto-save, performance metrics, dynamic visibility, and conditional branching.',
      features: [
        'Auto-save to localStorage',
        'Performance metrics and debugging',
        'Dynamic step visibility based on form values',
        'Conditional step branching',
        'Validation caching for performance',
        'Navigation history tracking',
        'Debug panel with real-time information',
        'Async guards and validation'
      ]
    }
  ];

  setActiveExample(index: number): void {
    this.activeExample = index;
  }
}