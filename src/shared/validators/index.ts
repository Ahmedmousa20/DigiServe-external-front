/**
 * Validators Module
 * 
 * Organized validation system with the following structure:
 * 
 * - core/: Base validation utilities and patterns
 * - domain/: Domain-specific validators (KSA, forms, business logic)
 * - legacy/: Existing validators (for backward compatibility)
 * 
 * Usage Examples:
 * 
 * // Basic validators
 * import { BASE_VALIDATORS } from '@shared/validators';
 * [BASE_VALIDATORS.emailFormat(), BASE_VALIDATORS.maxLength(50)]
 * 
 * // KSA-specific validators
 * import { ksaUnifiedNumberValidator, ksaPhoneNumberValidator } from '@shared/validators';
 * 
 * // Cross-field validators
 * import { eventOwnerMatchValidator, CROSS_FIELD_VALIDATORS } from '@shared/validators';
 * 
 * // Business logic validators
 * import { DATE_RANGE_VALIDATORS, FILE_UPLOAD_VALIDATORS } from '@shared/validators';
 */

//#region Core Exports
export * from './core';
export * from './conditional-validators';
//#endregion

//#region Domain Exports
export * from './domain';
//#endregion

//#region Legacy Exports (Backward Compatibility)
// Export legacy validators with specific names to avoid conflicts
export {
  cityBelongsToRegionValidator,
  locationBelongsToCityValidator,
  hallsBelongToLocationValidator,
  conditionalHallsValidator,
  EVENT_VENUE_ERROR_MESSAGES
} from './legacy/event-venue-validators';
//#endregion

//#region Direct Exports for Common Use Cases

// Most commonly used validators for easy access
export { ksaUnifiedNumberValidator } from './domain/ksa/ksa-unified-number.validator';
export { ksaPhoneNumberValidator, ksaAnyPhoneNumberValidator } from './domain/ksa/ksa-phone-number.validator';
export { eventOwnerMatchValidator } from './domain/forms/event-owner-match.validator';
export { eventVenueMatchValidator } from './domain/forms/event-venue-match.validator';
export { eventVenueAreaValidator, EventVenueAreaValidator } from './domain/forms/event-venue-area.validator';
export { eventVenueCapacityValidator, EventVenueCapacityValidator } from './domain/forms/event-venue-capacity.validator';

//#endregion