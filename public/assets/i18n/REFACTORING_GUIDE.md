# i18n Refactoring Guide

## Overview

This project now supports modular i18n translation files, allowing component-specific translations to be separated from the main translation files.

## Architecture

### Multi-File Translation Loader

The application uses a custom `MultiTranslateHttpLoader` that:
- Loads multiple translation files simultaneously
- Merges them into a single translation object
- Supports deep merging of nested translation keys

**Location:** `src/core/app-configs/multi-translate-loader.ts`

### Current Translation Structure

```
public/assets/i18n/
├── ar.json                    # Main Arabic translations
├── en.json                    # Main English translations
├── workshop/
│   ├── ar.json               # Workshop-specific Arabic translations
│   ├── en.json               # Workshop-specific English translations
│   └── README.md             # Workshop translations documentation
└── REFACTORING_GUIDE.md      # This file
```

## How to Add Component-Specific Translations

### Step 1: Create Translation Files

Create a new folder for your component:
```
public/assets/i18n/{component-name}/
├── ar.json
└── en.json
```

### Step 2: Add Translations

Example structure:
```json
{
  "YOUR_COMPONENT": {
    "TITLE": "Component Title",
    "BUTTONS": {
      "SAVE": "Save",
      "CANCEL": "Cancel"
    }
  }
}
```

### Step 3: Register in Multi-Loader

Update `src/core/app-configs/multi-translate-loader.ts`:

```typescript
export function MultiHttpLoaderFactory(http: HttpClient) {
  return new MultiTranslateHttpLoader(http, [
    { prefix: '/assets/i18n/', suffix: '.json' },
    { prefix: '/assets/i18n/workshop/', suffix: '.json' },
    { prefix: '/assets/i18n/your-component/', suffix: '.json' }, // Add this
  ]);
}
```

### Step 4: Use in Components

```typescript
import { TranslateService } from '@ngx-translate/core';

constructor(private translate: TranslateService) {}

// In code
const title = this.translate.instant('YOUR_COMPONENT.TITLE');

// In templates
{{ 'YOUR_COMPONENT.TITLE' | translate }}
```

## Benefits

1. **Modularity:** Each component's translations are isolated
2. **Maintainability:** Easier to find and update component-specific text
3. **Scalability:** Main translation files don't become bloated
4. **Team Collaboration:** Multiple developers can work on different translation files without conflicts
5. **Lazy Loading Ready:** Can be extended to load translations on-demand

## Example: Workshop Component

The workshop component demonstrates this pattern:

**Files:**
- `public/assets/i18n/workshop/ar.json`
- `public/assets/i18n/workshop/en.json`

**Usage in Component:**
```typescript
// workshop.component.ts
constructor(private translate: TranslateService) {
  this.breadcrumbs = [
    { label: this.translate.instant('WORKSHOP.BREADCRUMB_HOME') },
    { label: this.translate.instant('WORKSHOP.BREADCRUMB_WORKSHOP') }
  ];
}
```

**Usage in Template:**
```html
<!-- workshop.component.html -->
<h3>{{ 'WORKSHOP.TITLE' | translate }}</h3>
```

## Migration Checklist

When refactoring a component to use separate translations:

- [ ] Create component translation folder
- [ ] Add ar.json and en.json files
- [ ] Define translation keys with proper nesting
- [ ] Update multi-translate-loader.ts
- [ ] Import TranslateService in component
- [ ] Replace static text with translate.instant() or translate pipe
- [ ] Remove translations from main i18n files (optional)
- [ ] Test in both languages
- [ ] Document translation keys in component README

## Notes

- Translation keys are case-sensitive
- Use dot notation for nested keys: `COMPONENT.SECTION.KEY`
- Keep key names descriptive and consistent
- Always provide translations for both Arabic and English
