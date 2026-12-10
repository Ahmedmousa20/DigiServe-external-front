# Workshop Component Translations

This folder contains dedicated translation files for the Workshop component, separated from the main i18n files for better organization and maintainability.

## Files
- `ar.json` - Arabic translations
- `en.json` - English translations

## How It Works

The application uses a custom `MultiTranslateHttpLoader` (defined in `src/core/app-configs/multi-translate-loader.ts`) that automatically loads and merges translations from multiple sources:

1. Main translations: `/assets/i18n/{lang}.json`
2. Workshop translations: `/assets/i18n/workshop/{lang}.json`

The loader merges these files at runtime, so all translation keys are available throughout the application.

## Translation Keys

### WORKSHOP
- `TITLE` - Workshop page title
- `BREADCRUMB_HOME` - Home breadcrumb label
- `BREADCRUMB_WORKSHOP` - Workshop breadcrumb label
- `SAVE_AND_SEND` - Final submit button label

### WORKSHOP.STEPS
- `LICENSE_TYPE` - Step 1: Classification and Title
- `EVENT_DETAILS` - Step 2: Event Details
- `EVENT_OWNER` - Step 3: Event Owner
- `EVENT_VENUE` - Step 4: Host Venue
- `ATTACHMENTS` - Step 5: Supporting Attachments
- `ORDER_SUMMARY` - Step 6: Order Summary

## Usage

To use in components:
```typescript
this.translate.instant('WORKSHOP.TITLE')
```

To use in templates:
```html
{{ 'WORKSHOP.TITLE' | translate }}
```

## Adding More Component-Specific Translations

To add translations for other components:

1. Create a new folder: `public/assets/i18n/{component-name}/`
2. Add `ar.json` and `en.json` files with your translations
3. Update `MultiTranslateHttpLoader` in `src/core/app-configs/multi-translate-loader.ts` to include the new path:

```typescript
export function MultiHttpLoaderFactory(http: HttpClient) {
  return new MultiTranslateHttpLoader(http, [
    { prefix: '/assets/i18n/', suffix: '.json' },
    { prefix: '/assets/i18n/workshop/', suffix: '.json' },
    { prefix: '/assets/i18n/your-component/', suffix: '.json' }, // Add this
  ]);
}
```
