/**
 * Quick demo page for stepper examples
 * Access via: /stepper-demo
 */

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ExampleShowcaseComponent } from '../../../shared/components/stepper/examples/showcase/example-showcase.component';

@Component({
  selector: 'app-stepper-demo',
  standalone: true,
  imports: [CommonModule, RouterModule, ExampleShowcaseComponent],
  template: `
    <div class="demo-container">
      <!-- Quick navigation -->
      <div class="demo-nav">
        <h1>🧙‍♂️ Stepper Component Demo</h1>
        <p>Comprehensive examples of the WizardStepperComponent</p>
        
        <div class="quick-links">
          <a routerLink="/wizard-demo" class="demo-link">
            🧙‍♂️ Original Wizard Demo
          </a>
          <a routerLink="/stepper-examples" class="demo-link">
            📋 Full Showcase
          </a>
          <a routerLink="/stepper-examples/basic" class="demo-link">
            🚀 Basic Example
          </a>
          <a routerLink="/stepper-examples/navigation-override" class="demo-link">
            ⚙️ Navigation Override
          </a>
          <a routerLink="/stepper-examples/advanced-features" class="demo-link">
            🔥 Advanced Features
          </a>
        </div>
      </div>

      <!-- Embedded showcase -->
      <div class="demo-content">
        <stepper-example-showcase></stepper-example-showcase>
      </div>
    </div>
  `,
  styles: [`
    .demo-container {
      min-height: 100vh;
      background: linear-gradient(135deg, var(--bg-royal) 0%, var(--bg-forest-green) 100%);
    }
    
    .demo-nav {
      background: var(--bg-white);
      padding: 2rem;
      text-align: center;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      border-bottom: 1px solid var(--border-light);
    }
    
    :host-context(.dark) .demo-nav {
      background: var(--bg-surface-dark);
      border-bottom-color: var(--border-dark);
    }
    
    .demo-nav h1 {
      margin: 0 0 0.5rem 0;
      color: var(--color-onyx);
      font-size: 2.5rem;
    }
    
    :host-context(.dark) .demo-nav h1 {
      color: var(--color-white);
    }
    
    .demo-nav p {
      margin: 0 0 2rem 0;
      color: var(--color-slate);
      font-size: 1.2rem;
    }
    
    :host-context(.dark) .demo-nav p {
      color: var(--color-slate-light);
    }
    
    .quick-links {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    
    .demo-link {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: var(--bg-royal);
      color: var(--color-white);
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      transition: all 0.2s ease;
      box-shadow: 0 2px 4px rgba(24, 73, 169, 0.3);
    }
    
    .demo-link:hover {
      background: var(--bg-forest-green);
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(24, 73, 169, 0.4);
    }
    
    :host-context(.dark) .demo-link {
      background: var(--bg-forest-green);
      box-shadow: 0 2px 4px rgba(27, 131, 84, 0.3);
    }
    
    :host-context(.dark) .demo-link:hover {
      background: var(--bg-deep-emerald);
      box-shadow: 0 4px 8px rgba(27, 131, 84, 0.4);
    }
    
    .demo-content {
      background: var(--bg-white);
    }
    
    :host-context(.dark) .demo-content {
      background: var(--bg-surface-dark);
    }
    
    @media (max-width: 768px) {
      .demo-nav h1 {
        font-size: 2rem;
      }
      
      .quick-links {
        flex-direction: column;
        align-items: center;
      }
      
      .demo-link {
        width: 100%;
        max-width: 300px;
        text-align: center;
      }
    }
  `]
})
export class StepperDemoComponent {}