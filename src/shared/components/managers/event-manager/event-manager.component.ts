import { Component, Input, OnInit, OnDestroy, inject, forwardRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Select } from 'primeng/select';
import { Dialog } from '@angular/cdk/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { EventManagerService } from '@core/services/event-manager/event-manager.service';
import { EventManager } from '@shared/models/event-manager';
import { AddManagerModalComponent } from '../add-manager-modal/add-manager-modal.component';

/**
 * Event Manager Component
 * 
 * A unified component that provides complete event manager selection and management functionality.
 * Handles three key scenarios:
 * 1. Adding new event managers through a modal dialog
 * 2. Selecting existing event managers from a dropdown list
 * 3. Displaying selected event managers with removal capability
 * 
 * The component integrates with a parent form control to manage an array of selected event manager IDs.
 * 
 * @example
 * Basic usage in a reactive form:
 * ```typescript
 * // In your component
 * export class MyComponent {
 *   myForm = this.fb.group({
 *     eventManagerIds: [[], Validators.required]
 *   });
 * }
 * ```
 * 
 * ```html
 * <!-- In your template -->
 * <form [formGroup]="myForm">
 *   <app-event-manager-component
 *     [label]="'Event Managers'"
 *     [placeholder]="'Select event managers'"
 *     [required]="true"
 *     [disabled]="false"
 *     formControlName="eventManagerIds">
 *   </app-event-manager-component>
 * </form>
 * ```
 * 
 * @example
 * With custom labels and optional field:
 * ```html
 * <app-event-manager-component
 *   [label]="'Workshop Coordinators'"
 *   [placeholder]="'Choose coordinators'"
 *   [required]="false"
 *   formControlName="coordinatorIds">
 * </app-event-manager-component>
 * ```
 * 
 * @example
 * Disabled state:
 * ```html
 * <app-event-manager-component
 *   [label]="'Event Managers'"
 *   [disabled]="true"
 *   formControlName="eventManagerIds">
 * </app-event-manager-component>
 * ```
 */
@Component({
  selector: 'app-event-manager',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    Select,
    TranslateModule
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EventManagerComponent),
      multi: true
    }
  ],
  templateUrl: './event-manager.component.html',
  styleUrls: ['./event-manager.component.scss']
})
export class EventManagerComponent implements OnInit, OnDestroy, ControlValueAccessor {
  /**
   * Label text for the field
   */
  @Input() label: string = 'Event Manager';

  /**
   * Placeholder text for the dropdown
   */
  @Input() placeholder: string = 'Select an event manager';

  /**
   * Whether the field is required
   */
  @Input() required: boolean = false;

  /**
   * Whether the component is disabled
   */
  @Input() disabled: boolean = false;

  /**
   * Whether to allow multiple selections (default: true for backward compatibility)
   * Set to false for single selection mode
   */
  @Input() multiple: boolean = true;

  /**
   * List of all available event managers loaded from the backend
   */
  availableEventManagers: EventManager[] = [];

  /**
   * List of currently selected event managers
   */
  selectedEventManagers: EventManager[] = [];

  /**
   * Loading state indicator
   */
  isLoading: boolean = false;

  /**
   * Error message to display
   */
  error: string | null = null;

  /**
   * Current value (array of event manager IDs for multiple, single number for single)
   */
  private value: number[] | number | null = [];

  /**
   * Subject for managing subscriptions and cleanup
   */
  private destroy$ = new Subject<void>();

  /**
   * Injected services
   */
  private eventManagerService = inject(EventManagerService);
  private dialog = inject(Dialog);
  private cdr = inject(ChangeDetectorRef);

  /**
   * ControlValueAccessor callbacks
   */
  private onChange: (value: number[] | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  /**
   * Initialize the component
   * - Load available event managers
   */
  ngOnInit(): void {
    this.loadEventManagers();
  }

  /**
   * Cleanup on component destruction
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ControlValueAccessor implementation
  writeValue(value: number[] | number | null): void {
    if (this.multiple) {
      this.value = Array.isArray(value) ? value : [];
    } else {
      this.value = typeof value === 'number' ? value : null;
    }
    this.syncSelectedManagers();
  }

  registerOnChange(fn: (value: number[] | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  /**
   * Sync selected managers based on current value
   */
  private syncSelectedManagers(): void {
    if (this.multiple) {
      const valueArray = Array.isArray(this.value) ? this.value : [];
      if (valueArray.length === 0) {
        this.selectedEventManagers = [];
        return;
      }
      this.selectedEventManagers = this.availableEventManagers.filter(
        manager => valueArray.includes(manager.id)
      );
    } else {
      const singleValue = typeof this.value === 'number' ? this.value : null;
      if (!singleValue) {
        this.selectedEventManagers = [];
        return;
      }
      const selectedManager = this.availableEventManagers.find(
        manager => manager.id === singleValue
      );
      this.selectedEventManagers = selectedManager ? [selectedManager] : [];
    }
  }

  /**
   * Load available event managers from the backend
   * Sets loading state and handles errors
   */
  loadEventManagers(): void {
    this.isLoading = true;
    this.error = null;
    console.log('🔄 Loading event managers... isLoading:', this.isLoading);

    this.eventManagerService.getManagers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (managers: EventManager[]) => {
          console.log('✅ Event managers loaded:', managers.length, 'managers');
          this.availableEventManagers = managers;
          this.isLoading = false;
          console.log('✅ isLoading set to false:', this.isLoading);
          // Sync selected managers after loading available managers
          this.syncSelectedManagers();
          // Manually trigger change detection
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('❌ Error loading event managers:', err);
          this.error = 'Failed to load event managers. Please try again.';
          this.isLoading = false;
          this.availableEventManagers = [];
          // Manually trigger change detection
          this.cdr.markForCheck();
        }
      });
  }

  /**
   * Open the Add Event Manager modal
   * Opens a dialog for creating a new event manager
   * On successful creation, adds the new manager to the selected list
   * Handles modal cancel (no changes made)
   */
  openAddEventManagerModal(): void {
    // Open the modal dialog
    const dialogRef = this.dialog.open<{ success: boolean; manager: EventManager } | undefined>(
      AddManagerModalComponent, 
      {
        width: '800px',
        maxWidth: '95vw',
        disableClose: false,
        panelClass: 'custom-dialog-container'
      }
    );

    // Handle modal close
    dialogRef.closed
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          // Check if modal was closed with success and manager data
          if (result && result.success && result.manager) {
            const newManager = result.manager;
            
            // Refresh the available managers list from backend to ensure we have the latest data
            this.loadEventManagers();
            
            // Add the new manager to selected managers list
            if (this.multiple) {
              this.selectedEventManagers.push(newManager);
            } else {
              this.selectedEventManagers = [newManager];
            }
            
            // Update form control with the new selection
            this.updateFormControl();
          }
          // If result is null or success is false, modal was cancelled - no action needed
        },
        error: (err) => {
          console.error('Error handling modal close:', err);
        }
      });
  }

  /**
   * Handle event manager selection from dropdown
   * Adds the selected event manager to the selected list and updates the parent control
   * 
   * @param eventManagerId - ID of the selected event manager
   */
  onEventManagerSelected(eventManagerId: number): void {
    if (!eventManagerId) {
      return;
    }

    // Find the selected event manager in the available list
    const selectedManager = this.availableEventManagers.find(
      manager => manager.id === eventManagerId
    );

    if (!selectedManager) {
      console.error('Selected event manager not found:', eventManagerId);
      return;
    }

    if (this.multiple) {
      // Multi-select mode: add to list if not already selected
      const alreadySelected = this.selectedEventManagers.some(
        manager => manager.id === eventManagerId
      );

      if (alreadySelected) {
        return;
      }

      // Add to selected list
      this.selectedEventManagers.push(selectedManager);
    } else {
      // Single-select mode: replace current selection
      this.selectedEventManagers = [selectedManager];
    }

    // Update form control
    this.updateFormControl();
  }

  /**
   * Handle event manager removal from selected list
   * Removes the event manager from the selected list and updates the parent control
   * 
   * @param eventManagerId - ID of the event manager to remove
   */
  onEventManagerRemoved(eventManagerId: number): void {
    if (!eventManagerId) {
      return;
    }

    // Find the index of the event manager to remove
    const index = this.selectedEventManagers.findIndex(
      manager => manager.id === eventManagerId
    );

    if (index === -1) {
      console.error('Event manager not found in selected list:', eventManagerId);
      return;
    }

    // Remove the event manager from the selected list
    this.selectedEventManagers.splice(index, 1);

    // Update form control with the new selection
    this.updateFormControl();
  }

  /**
   * Update the form control with the current selection
   * Extracts the array of selected event manager IDs and notifies the form
   */
  private updateFormControl(): void {
    // Extract selected event manager IDs, filtering out any undefined/null IDs
    const selectedIds = this.selectedEventManagers
      .filter(manager => manager && manager.id !== undefined && manager.id !== null)
      .map(manager => manager.id);

    if (this.multiple) {
      // Multi-select: return array
      this.value = selectedIds;
      this.onChange(selectedIds);
    } else {
      // Single-select: return single number or null
      const singleValue = selectedIds.length > 0 ? selectedIds[0] : null;
      this.value = singleValue;
      this.onChange(singleValue);
    }
    
    this.onTouched();
  }

  /**
   * Get the list of event managers available for selection in the dropdown
   * Filters out already selected event managers
   * 
   * @returns Array of event managers that can be selected
   */
  getAvailableEventManagersForDropdown(): EventManager[] {
    // Filter out event managers that are already selected
    const selectedIds = this.selectedEventManagers.map(manager => manager.id);
    
    return this.availableEventManagers.filter(
      manager => !selectedIds.includes(manager.id)
    );
  }
}
