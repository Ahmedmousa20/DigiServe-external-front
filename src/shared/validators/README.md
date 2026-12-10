# Validators Module

A comprehensive, organized validation system for Angular reactive forms with support for KSA-specific business rules, cross-field validation, and reusable validation patterns.

## 📁 Structure

```
src/shared/validators/
├── README.md                          # This documentation
├── index.ts                           # Main exports
├── core/                              # Core validation utilities
│   ├── validation-patterns.ts         # Regex patterns and constants
│   ├── base-validators.ts             # Basic reusable validators
│   ├── cross-field-validators.ts      # Cross-field validation utilities
│   └── index.ts
├── domain/                            # Domain-specific validators
│   ├── ksa/                          # KSA-specific validators
│   │   ├── ksa-unified-number.validator.ts
│   │   ├── ksa-phone-number.validator.ts
│   │   └── index.ts
│   ├── forms/                        # Form-specific cross-field validators
│   │   ├── event-owner-match.validator.ts
│   │   ├── event-venue-match.validator.ts
│   │   └── index.ts
│   ├── business/                     # Business logic validators
│   │   ├── date-range.validator.ts
│   │   ├── file-upload.validator.ts
│   │   └── index.ts
│   └── index.ts
├── legacy/                           # Existing validators (backward compatibility)
│   ├── custom-validators.ts
│   ├── event-venue-validators.ts
│   └── index.ts
├── conditional-validators.ts         # Conditional validation helpers
├── event-owner-match.validator.ts    # Legacy (kept for compatibility)
└── ksa-unified-number.validator.ts   # Legacy (kept for compatibility)
```

## 🚀 Quick Start

### Basic Usage

```typescript
import { BASE_VALIDATORS, VALIDATION_PATTERNS } from '@shared/validators';

// Simple field validation
const nameControl = new FormControl('', [
  Validators.required,
  BASE_VALIDATORS.arabicOnly(),
  BASE_VALIDATORS.maxLength(100)
]);

// Email validation
const emailControl = new FormControl('', [
  Validators.required,
  BASE_VALIDATORS.emailFormat()
]);

// Number validation
const ageControl = new FormControl('', [
  Validators.required,
  BASE_VALIDATORS.positiveValue(),
  BASE_VALIDATORS.maxValue(120)
]);
```

### KSA-Specific Validators

```typescript
import { ksaUnifiedNumberValidator, ksaPhoneNumberValidator } from '@shared/validators';

// KSA Unified Number (700xxxxxxx)
const unifiedNumberControl = new FormControl('', [
  Validators.required,
  ksaUnifiedNumberValidator()
]);

// KSA Phone Number
const phoneControl = new FormControl('', [
  Validators.required,
  ksaPhoneNumberValidator()
]);
```

### Cross-Field Validation

```typescript
import { eventOwnerMatchValidator, CROSS_FIELD_VALIDATORS } from '@shared/validators';

// Complex form validation
const eventOwnerForm = new FormGroup({
  insideTheKingdom: new FormControl(true),
  unifiedNumber: new FormControl(''),
  ownerName: new FormControl(''),
  email: new FormControl('')
}, {
  validators: [eventOwnerMatchValidator()]
});

// Date range validation
const eventForm = new FormGroup({
  startDate: new FormControl(''),
  endDate: new FormControl('')
}, {
  validators: [CROSS_FIELD_VALIDATORS.dateRange('startDate', 'endDate')]
});
```

### File Upload Validation

```typescript
import { FILE_UPLOAD_VALIDATORS } from '@shared/validators';

// Image file validation
const imageControl = new FormControl('', [
  Validators.required,
  ...FILE_UPLOAD_VALIDATORS.image()
]);

// Document validation
const documentControl = new FormControl('', [
  Validators.required,
  ...FILE_UPLOAD_VALIDATORS.document()
]);

// Workshop attachment validation
const attachmentControl = new FormControl('', [
  Validators.required,
  ...FILE_UPLOAD_VALIDATORS.workshopAttachment()
]);
```

### Conditional Validation

```typescript
import { applyValidatorsIf } from '@shared/validators';

// Apply validators conditionally
const isCompanyControl = this.form.get('isCompany')!;
const emailControl = this.form.get('email')!;

isCompanyControl.valueChanges.subscribe(isCompany => {
  applyValidatorsIf(emailControl, !!isCompany, [
    Validators.required,
    BASE_VALIDATORS.emailFormat()
  ], {
    falseValidators: [BASE_VALIDATORS.emailFormat()], // Keep format check
    resetOnFalse: false,
    emitEvent: false
  });
});
```

## 📋 Available Validators

### Core Validators (BASE_VALIDATORS)

#### Pattern Validators
- `arabicOnly()` - Arabic text only
- `englishOnly()` - English text only
- `numbersOnly()` - Numbers only
- `positiveNumber()` - Positive numbers pattern

#### Length Validators
- `maxLength(length)` - Maximum length
- `minLength(length)` - Minimum length

#### Number Validators
- `notZero()` - Value must not be zero
- `positiveValue()` - Value must be positive
- `minValue(min)` - Minimum value
- `maxValue(max)` - Maximum value

#### Contact Validators
- `emailFormat()` - Email format validation
- `saudiPhone()` - Saudi phone number format
- `internationalPhone()` - International phone format

#### Array Validators
- `notEmptyArray()` - Array must not be empty

### KSA-Specific Validators

#### Unified Number
- `ksaUnifiedNumberValidator()` - Validates 700xxxxxxx format

#### Phone Numbers
- `ksaPhoneNumberValidator()` - Saudi mobile numbers
- `ksaLandlineNumberValidator()` - Saudi landline numbers
- `ksaAnyPhoneNumberValidator()` - Any Saudi phone number

### Cross-Field Validators (CROSS_FIELD_VALIDATORS)

#### Date/Time Validators
- `dateRange(fromKey, toKey)` - Date range validation
- `timeRange(fromKey, toKey)` - Time range validation
- `minDaysFromToday(dateKey, minDays)` - Minimum days from today
- `dateWindow(startKey, endKey, maxDays)` - Date window validation

#### Field Matching
- `fieldMatch(field1, field2)` - Fields must match

#### Conditional Requirements
- `requiredWhen(targetKey, conditionKey, value)` - Required when condition met
- `requiredWhenNotBlank(targetKey, conditionKey)` - Required when other field not blank

### Business Logic Validators

#### Date Range Validators (DATE_RANGE_VALIDATORS)
- `minWorkingDaysFromToday(days)` - Minimum working days from today
- `maxEventDuration(days)` - Maximum event duration
- `eventSubmissionRules()` - Event submission business rules

#### File Upload Validators (FILE_UPLOAD_VALIDATORS)
- `fileSize(maxBytes)` - File size validation
- `fileType(allowedTypes)` - File type validation
- `image()` - Image file preset (JPG, PNG, 5MB)
- `document()` - Document preset (PDF, DOC, 10MB)
- `workshopAttachment()` - Workshop attachment preset (JPG, PNG, PDF, 2MB)

### Form-Specific Validators

#### Event Owner Validation
- `eventOwnerMatchValidator()` - Complex event owner business rules

#### Event Venue Validation
- `eventVenueMatchValidator()` - Event venue business rules

## 🔧 Advanced Usage

### Custom Error Messages

```typescript
// Check for specific error types
if (control.errors?.['ksaUnifiedNumber']) {
  return 'رقم 700 الموحد يجب أن يكون 10 أرقام بالضبط ويبدأ بـ 700';
}

if (control.errors?.['email']) {
  return 'البريد الإلكتروني غير صحيح';
}
```

### Creating Custom Validators

```typescript
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { VALIDATION_ERROR_KEYS } from '@shared/validators';

export function customBusinessRuleValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    
    if (!value) return null;
    
    // Your custom validation logic here
    const isValid = /* your logic */;
    
    return isValid ? null : { customBusinessRule: { value } };
  };
}
```

### Input Restrictions

```typescript
// Restrict input to numbers only (in component)
onNumberInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = input.value;
  
  // Remove non-numeric characters
  const numericValue = value.replace(/[^0-9]/g, '');
  
  // Update form control if changed
  if (value !== numericValue) {
    this.form.get('fieldName')?.setValue(numericValue);
  }
}
```

## 🔄 Migration Guide

### From Legacy Validators

```typescript
// Old way
import { pattern, customValidationTypes } from '@shared/validators/custom-validators';

// New way
import { BASE_VALIDATORS, VALIDATION_PATTERNS } from '@shared/validators';

// Old
[pattern('ARABIC_ONLY')]

// New
[BASE_VALIDATORS.arabicOnly()]
```

### Updating Existing Forms

1. **Replace individual validators:**
   ```typescript
   // Old
   [Validators.pattern(/^[\u0621-\u064A ]+$/)]
   
   // New
   [BASE_VALIDATORS.arabicOnly()]
   ```

2. **Update cross-field validators:**
   ```typescript
   // Old
   { validators: [eventOwnerMatchValidator()] }
   
   // New (same, but now with better error handling)
   { validators: [eventOwnerMatchValidator()] }
   ```

3. **Add input restrictions:**
   ```html
   <!-- Add to template -->
   <input 
     formControlName="unifiedNumber"
     maxlength="10"
     (input)="onUnifiedNumberInput($event)"
   />
   ```

## 🎯 Best Practices

### 1. Validator Composition
```typescript
// Compose validators for reusability
const arabicNameValidators = [
  Validators.required,
  BASE_VALIDATORS.arabicOnly(),
  BASE_VALIDATORS.maxLength(VALIDATION_LENGTHS.ARABIC_NAME_MAX)
];

const nameControl = new FormControl('', arabicNameValidators);
```

### 2. Error Key Consistency
```typescript
// Use consistent error keys from VALIDATION_ERROR_KEYS
import { VALIDATION_ERROR_KEYS } from '@shared/validators';

// In your validator
return { [VALIDATION_ERROR_KEYS.REQUIRED]: true };
```

### 3. Conditional Validation
```typescript
// Use applyValidatorsIf for dynamic validation
applyValidatorsIf(control, condition, validators, {
  falseValidators: [], // Always specify what happens when false
  emitEvent: false     // Avoid loops in subscriptions
});
```

### 4. Input Restrictions
```typescript
// Always combine input restrictions with validation
// Template: maxlength + input handler
// Component: input sanitization
// Validators: format validation
```

## 🐛 Troubleshooting

### Common Issues

1. **Circular Dependencies**
   - Import from specific files, not index files when possible
   - Use `@shared/validators/domain/ksa/ksa-unified-number.validator`

2. **Validator Not Triggering**
   - Call `updateValueAndValidity()` after changing validators
   - Check if control is disabled (disabled controls skip validation)

3. **Error Messages Not Showing**
   - Ensure control is marked as `touched`
   - Check error key names match your template conditions

4. **Performance Issues**
   - Avoid complex validators in `valueChanges` subscriptions
   - Use `emitEvent: false` in conditional validation

## 📚 Examples

See the `examples/` folder for complete working examples of:
- Basic form validation
- Complex cross-field validation
- File upload validation
- KSA-specific validation
- Conditional validation patterns

## 🤝 Contributing

When adding new validators:

1. **Choose the right location:**
   - Core: Reusable, generic validators
   - Domain: Business-specific validators
   - Legacy: Backward compatibility only

2. **Follow naming conventions:**
   - Functions: `camelCaseValidator()`
   - Constants: `UPPER_SNAKE_CASE`
   - Error keys: Use `VALIDATION_ERROR_KEYS`

3. **Add comprehensive tests**
4. **Update this documentation**
5. **Add TypeScript types for better IntelliSense**

## 📄 License

This validation system is part of the eService External project and follows the same licensing terms.