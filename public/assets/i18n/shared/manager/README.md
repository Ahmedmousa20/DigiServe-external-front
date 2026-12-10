# Manager Component Translations

This folder contains translations for all manager-related components and modals.

## Structure

```
public/assets/i18n/shared/manager/
├── ar.json               # Arabic translations
├── en.json               # English translations
└── README.md             # This documentation file
```

## Translation Keys

### MANAGER.ADD_MANAGER_MODAL

Contains all translations for the Add Manager Modal component.

#### Fields
- `TITLE`: Modal title
- `LOADING`: Loading message
- `FIELDS.*`: All form field labels and placeholders (validation messages use common keys)
- `BUTTONS.*`: Button labels (Cancel, Add, Saving)
- `ERRORS.*`: Error messages for various failure scenarios
- `ARIA.*`: Accessibility labels for screen readers

#### Proof Types
- `MANAGER.PROOF_TYPES.*`: Document type options (National ID, Passport, Residence)

#### Validation Messages
This component uses common validation messages from the main translation files:
- `COMMON.REQUIRED_FIELD`: For required field validation
- `COMMON_ERROR_VALIDATION_INPUT.EMAIL_VALIDATION`: For email format validation
- `COMMON_ERROR_VALIDATION_INPUT.PHONE_NUMBER_VALIDATION`: For phone number validation

This approach avoids duplication and ensures consistency across the application.

## Usage in Components

### TypeScript
```typescript
import { TranslateService } from '@ngx-translate/core';

constructor(private translate: TranslateService) {}

// Get translated text
const title = this.translate.instant('MANAGER.ADD_MANAGER_MODAL.TITLE');
```

### HTML Templates
```html
<!-- Static text -->
<h3>{{ 'MANAGER.ADD_MANAGER_MODAL.TITLE' | translate }}</h3>

<!-- Dynamic attributes -->
<input [placeholder]="'MANAGER.ADD_MANAGER_MODAL.FIELDS.EMAIL.PLACEHOLDER' | translate">

<!-- Conditional messages -->
<span *ngIf="hasError">{{ 'MANAGER.ADD_MANAGER_MODAL.FIELDS.EMAIL.REQUIRED' | translate }}</span>
```

## Components Using These Translations

- `AddManagerModalComponent` - Modal for creating new event managers

## Adding New Translations

1. Add the key to both `ar.json` and `en.json` files
2. Use descriptive, nested key names following the existing pattern
3. Test in both Arabic and English languages
4. Update this README if adding new sections

## Translation Guidelines

- Keep keys descriptive and hierarchical
- Use UPPER_CASE for translation keys
- Provide both Arabic and English versions
- Include proper punctuation and formatting
- Consider RTL layout for Arabic text
- Add accessibility labels for screen readers
- **Use common validation messages**: Don't duplicate validation messages that already exist in `COMMON` or `COMMON_ERROR_VALIDATION_INPUT` sections

## Notes

- These translations are automatically loaded by the `MultiTranslateHttpLoader`
- Changes to translation files require a browser refresh to take effect
- Missing translation keys will display the key name as fallback