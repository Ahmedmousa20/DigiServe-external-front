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

type EventVenueAreaControlName =
  | 'fkLocationId'
  | 'amountOfRentedArea';

/**
 * Error keys owned by THIS validator.
 */
const OWNED_ERROR_KEYS = [
  'rentedAreaExceedsLocation'
] as const;

//#endregion

//#region Location Area Service Integration

/**
 * Interface for location data that provides area information
 */
interface LocationWithArea {
  id: number;
  totalArea?: number;
}

/**
 * Service interface for getting location area data
 */
interface LocationAreaService {
  getLocationArea(locationId: number): number | null;
}

/**
 * Registry for location area data
 */
class LocationAreaRegistry {
  private locationData: Map<number, number> = new Map();
  private service: LocationAreaService | null = null;

  static getInstance(): LocationAreaRegistry {
    return createSingletonRegistry(LocationAreaRegistry, 'LocationAreaRegistry');
  }

  setService(service: LocationAreaService): void {
    this.service = service;
  }

  setLocationArea(locationId: number, area: number): void {
    this.locationData.set(locationId, area);
  }

  getLocationArea(locationId: number): number | null {
    // First try the cached data
    const cachedArea = this.locationData.get(locationId);
    if (cachedArea !== undefined) {
      return cachedArea;
    }

    // Then try the service if available
    if (this.service) {
      return this.service.getLocationArea(locationId);
    }

    return null;
  }

  clearData(): void {
    this.locationData.clear();
  }
}

//#endregion

//#region Validator

/**
 * Cross-field validator for event venue area validation:
 * - Validates that amountOfRentedArea does not exceed the selected location's total area
 * - Only validates when both locationId and rentedArea are present
 * - Uses LocationAreaRegistry to get location area data
 */
export function eventVenueAreaValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    if (!group) return null;

    const locationIdControl = getChild(group, 'fkLocationId');
    const rentedAreaControl = getChild(group, 'amountOfRentedArea');

    const fields: EventVenueAreaControlName[] = ['fkLocationId', 'amountOfRentedArea'];

    // Clear only our owned errors to avoid stale errors while preserving other validators
    clearOwnedErrors(group, fields, OWNED_ERROR_KEYS);

    // Skip validation if either field is blank
    const locationId = locationIdControl?.value;
    const rentedArea = rentedAreaControl?.value;

    if (isBlank(locationId) || isBlank(rentedArea)) {
      return null;
    }

    // Get location area from registry
    const registry = LocationAreaRegistry.getInstance();
    const locationArea = registry.getLocationArea(Number(locationId));

    // Skip validation if location area is not available
    if (locationArea === null || locationArea <= 0) {
      return null;
    }

    // Validate that rented area doesn't exceed location area
    const rentedAreaValue = Number(rentedArea);
    const exceedsArea = !isNaN(rentedAreaValue) && rentedAreaValue > locationArea;

    // Add error to the rented area control
    addOrRemoveErrorKey(
      rentedAreaControl,
      'rentedAreaExceedsLocation',
      exceedsArea,
      { max: locationArea, actual: rentedAreaValue }
    );

    // Return group-level error if validation fails
    return exceedsArea ? { eventVenueAreaValidation: true } : null;
  };
}

//#endregion

//#region Public API

/**
 * Public API for components to register location area data
 */
export const EventVenueAreaValidator = {
  /**
   * Set location area data for validation
   */
  setLocationArea(locationId: number, area: number): void {
    LocationAreaRegistry.getInstance().setLocationArea(locationId, area);
  },

  /**
   * Set a service for getting location area data
   */
  setLocationAreaService(service: LocationAreaService): void {
    LocationAreaRegistry.getInstance().setService(service);
  },

  /**
   * Clear all cached location data
   */
  clearLocationData(): void {
    LocationAreaRegistry.getInstance().clearData();
  },

  /**
   * Get the validator function
   */
  validator: eventVenueAreaValidator
};

//#endregion