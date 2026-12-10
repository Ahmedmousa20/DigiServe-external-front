import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_ERROR_KEYS } from '../../core/validation-patterns';
import { 
  FormControlName, 
  isBlank, 
  getChild, 
  addOrRemoveErrorKey, 
  clearOwnedErrors,
  createSingletonRegistry 
} from './form-validator-utils';

//#region Types & Constants

type EventVenueCapacityControlName = 'hallIds';

/**
 * Error keys owned by THIS validator.
 */
const OWNED_ERROR_KEYS = [
  'insufficientHallCapacity'
] as const;

//#endregion

//#region Hall Capacity Service Integration

/**
 * Interface for hall data that provides capacity information
 */
interface HallWithCapacity {
  id: number;
  capacity: number;
}

/**
 * Service interface for getting hall capacity data and attendee count
 */
interface HallCapacityService {
  getHallCapacity(hallId: number): number | null;
  getTotalAttendees(): number;
}

/**
 * Registry for hall capacity data and attendee information
 */
class HallCapacityRegistry {
  private hallData: Map<number, number> = new Map();
  private totalAttendees: number = 0;
  private service: HallCapacityService | null = null;

  static getInstance(): HallCapacityRegistry {
    return createSingletonRegistry(HallCapacityRegistry, 'HallCapacityRegistry');
  }

  setService(service: HallCapacityService): void {
    this.service = service;
  }

  setHallCapacity(hallId: number, capacity: number): void {
    this.hallData.set(hallId, capacity);
  }

  setTotalAttendees(count: number): void {
    this.totalAttendees = count;
  }

  getHallCapacity(hallId: number): number | null {
    // First try the cached data
    const cachedCapacity = this.hallData.get(hallId);
    if (cachedCapacity !== undefined) {
      return cachedCapacity;
    }

    // Then try the service if available
    if (this.service) {
      return this.service.getHallCapacity(hallId);
    }

    return null;
  }

  getTotalAttendees(): number {
    if (this.service) {
      return this.service.getTotalAttendees();
    }
    return this.totalAttendees;
  }

  clearData(): void {
    this.hallData.clear();
    this.totalAttendees = 0;
  }
}

//#endregion

//#region Validator

/**
 * Cross-field validator for event venue hall capacity validation:
 * - Validates that the sum of selected halls' capacity is greater than or equal to total attendees
 * - Only validates when both hallIds and attendee count are available
 * - Uses HallCapacityRegistry to get hall capacity data and attendee count
 */
export function eventVenueCapacityValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    if (!group) return null;

    const hallIdsControl = getChild(group, 'hallIds');
    const fields: EventVenueCapacityControlName[] = ['hallIds'];

    // Clear only our owned errors to avoid stale errors while preserving other validators
    clearOwnedErrors(group, fields, OWNED_ERROR_KEYS);

    // Skip validation if hallIds is blank
    const hallIds = hallIdsControl?.value;
    if (isBlank(hallIds) || !Array.isArray(hallIds)) {
      return null;
    }

    // Get registry instance
    const registry = HallCapacityRegistry.getInstance();
    const totalAttendees = registry.getTotalAttendees();

    // Skip validation if no attendees count is available
    if (totalAttendees <= 0) {
      return null;
    }

    // Calculate total capacity of selected halls
    let totalCapacity = 0;
    let hasValidCapacityData = false;

    for (const hallId of hallIds) {
      const capacity = registry.getHallCapacity(Number(hallId));
      if (capacity !== null && capacity >= 0) {
        totalCapacity += capacity;
        hasValidCapacityData = true;
      }
    }

    // Skip validation if no valid capacity data is available
    if (!hasValidCapacityData) {
      return null;
    }

    // Validate that total capacity is sufficient for attendees
    const insufficientCapacity = totalCapacity < totalAttendees;

    // Add error to the hallIds control
    addOrRemoveErrorKey(
      hallIdsControl,
      'insufficientHallCapacity',
      insufficientCapacity,
      { 
        totalCapacity, 
        totalAttendees, 
        shortfall: totalAttendees - totalCapacity 
      }
    );

    // Return group-level error if validation fails
    return insufficientCapacity ? { eventVenueCapacityValidation: true } : null;
  };
}

//#endregion

//#region Public API

/**
 * Public API for components to register hall capacity data and attendee count
 */
export const EventVenueCapacityValidator = {
  /**
   * Set hall capacity data for validation
   */
  setHallCapacity(hallId: number, capacity: number): void {
    HallCapacityRegistry.getInstance().setHallCapacity(hallId, capacity);
  },

  /**
   * Set total attendees count for validation
   */
  setTotalAttendees(count: number): void {
    HallCapacityRegistry.getInstance().setTotalAttendees(count);
  },

  /**
   * Set a service for getting hall capacity data and attendee count
   */
  setHallCapacityService(service: HallCapacityService): void {
    HallCapacityRegistry.getInstance().setService(service);
  },

  /**
   * Clear all cached hall data
   */
  clearHallData(): void {
    HallCapacityRegistry.getInstance().clearData();
  },

  /**
   * Get the validator function
   */
  validator: eventVenueCapacityValidator
};

//#endregion