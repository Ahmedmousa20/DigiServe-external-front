# Region-City Selector Component

A reusable component that encapsulates region and city selection logic with automatic dependency handling.

## Features

- Automatic city loading based on selected region
- Integrates with parent forms via `ControlContainer`
- Customizable control names and labels
- Built-in validation support
- Responsive grid layout

## Usage

### Basic Usage

```html
<form [formGroup]="myForm">
  <app-region-city-selector
    [regionOptions]="regions"
  ></app-region-city-selector>
</form>
```

### Custom Control Names

```html
<app-region-city-selector
  [regionOptions]="regions"
  regionControlName="customRegion"
  cityControlName="customCity"
></app-region-city-selector>
```

### Custom Labels

```html
<app-region-city-selector
  [regionOptions]="regions"
  regionLabel="CUSTOM.REGION_LABEL"
  cityLabel="CUSTOM.CITY_LABEL"
></app-region-city-selector>
```

### Without Labels

```html
<app-region-city-selector
  [regionOptions]="regions"
  [showLabels]="false"
></app-region-city-selector>
```

### Optional Fields

```html
<app-region-city-selector
  [regionOptions]="regions"
  [required]="false"
></app-region-city-selector>
```

### Without Translation (Plain Text Labels)

```html
<app-region-city-selector
  [regionOptions]="regions"
  regionLabel="المنطقة"
  cityLabel="المدينة"
  [useTranslation]="false"
></app-region-city-selector>
```

## Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `regionControlName` | string | `'region'` | Form control name for region field |
| `cityControlName` | string | `'city'` | Form control name for city field |
| `regionLabel` | string | `'INFORMATIVE.REGION'` | Translation key for region label |
| `cityLabel` | string | `'INFORMATIVE.CITY_PROVINCE'` | Translation key for city label |
| `regionOptions` | any[] | `[]` | Array of region options |
| `showLabels` | boolean | `true` | Whether to show field labels |
| `required` | boolean | `true` | Whether fields are required (shows asterisk) |
| `useTranslation` | boolean | `true` | Whether to use translation pipe for labels |

## Form Setup

Your parent form must have the corresponding form controls:

```typescript
this.form = this.fb.group({
  region: ['', Validators.required],
  city: ['', Validators.required],
  // ... other fields
});
```

## Dependencies

- `GenericSelectComponent` - For dropdown functionality
- `RegionService` - For fetching cities by region
- `TranslateModule` - For i18n support
