/**
 * Manager Components Module
 * 
 * This module provides reusable components for managing event managers across the application.
 * 
 * Components:
 * 
 * 1. EventManagerComponent - Main unified component for event manager selection and management
 *    - Provides dropdown selection of existing event managers
 *    - Allows adding new event managers via modal dialog
 *    - Displays selected event managers with removal capability
 *    - Integrates with parent FormControl for reactive forms
 * 
 * 2. AddManagerModalComponent - Modal dialog for creating new event managers
 *    - Reactive form with validation
 *    - Handles POST requests to backend
 *    - Error handling and loading states
 * 
 * 3. ManagerSelectorComponent - Standalone selector component
 * 
 * 4. ManagerListComponent - Display component for manager lists
 * 
 * @example
 * Import the main component in your standalone component:
 * ```typescript
 * import { EventManagerComponent } from '@shared/components/managers';
 * 
 * @Component({
 *   standalone: true,
 *   imports: [EventManagerComponent, ReactiveFormsModule]
 * })
 * export class MyComponent {
 *   myForm = this.fb.group({
 *     eventManagerIds: [[], Validators.required]
 *   });
 * }
 * ```
 */

// Manager Components - Barrel Export
export { AddManagerModalComponent } from './add-manager-modal/add-manager-modal.component';
export { ManagerSelectorComponent } from './manager-selector/manager-selector.component';
export { ManagerListComponent } from './manager-list/manager-list.component';
export { EventManagerComponent } from './event-manager/event-manager.component';
