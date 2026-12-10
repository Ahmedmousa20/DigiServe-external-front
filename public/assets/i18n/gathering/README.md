# Gathering Component Translations

This folder contains dedicated translation files for the Gathering component, separated from the main i18n files for better organization and maintainability.

## Files
- `ar.json` - Arabic translations for gathering component
- `en.json` - English translations for gathering component

## Usage

The translation loader is configured to merge files from multiple locations:

1. Main translations: `/assets/i18n/{lang}.json`
2. Gathering translations: `/assets/i18n/gathering/{lang}.json`

The loader merges these files at runtime, so all translation keys are available throughout the application.

## Translation Keys

### GATHERING
- `TITLE` - Gathering page title
- `BREADCRUMB_HOME` - Home breadcrumb label
- `BREADCRUMB_GATHERING` - Gathering breadcrumb label
- `SAVE_AND_SEND` - Final submit button label

### GATHERING.STEPS
- `LICENSE_TYPE` - Step 1: Classification and Title
- `EVENT_DETAILS` - Step 2: Event Details
- `EVENT_OWNER` - Step 3: Event Owner
- `EVENT_VENUE` - Step 4: Host Venue
- `ATTACHMENTS` - Step 5: Supporting Attachments
- `ORDER_SUMMARY` - Step 6: Order Summary

## Usage in Components

To use in components:
```typescript
this.translate.instant('GATHERING.TITLE')
```

To use in templates:
```html
{{ 'GATHERING.TITLE' | translate }}
```

## Adding New Component Translations

To add translations for a new component:

1. Create a new folder: `/assets/i18n/your-component/`
2. Add language files: `ar.json`, `en.json`
3. Update the loader configuration in `app.config.ts`:

```typescript
export function HttpLoaderFactory(http: HttpClient) {
  return new MultiTranslateHttpLoader(http, [
    { prefix: '/assets/i18n/', suffix: '.json' },
    { prefix: '/assets/i18n/gathering/', suffix: '.json' },
    { prefix: '/assets/i18n/your-component/', suffix: '.json' }, // Add this
  ]);
}
```

## Benefits

1. **Modular Organization:** Each component has its own translation namespace
2. **Maintainability:** Easy to manage component-specific translations
3. **Scalability:** Simple to add new components without cluttering main files
4. **Team Collaboration:** Different teams can work on translations independently
5. **Lazy Loading Ready:** Can be extended to load translations on-demand

## Example: Gathering Component

The gathering component demonstrates this pattern:

**Files:**
- `public/assets/i18n/gathering/ar.json`
- `public/assets/i18n/gathering/en.json`

**Usage in Component:**
```typescript
// gathering.component.ts
constructor(private translate: TranslateService) {
  this.breadcrumbs = [
    { label: this.translate.instant('GATHERING.BREADCRUMB_HOME') },
    { label: this.translate.instant('GATHERING.BREADCRUMB_GATHERING') }
  ];
}
```

**Usage in Template:**
```html
<!-- gathering.component.html -->
<h3>{{ 'GATHERING.TITLE' | translate }}</h3>
```