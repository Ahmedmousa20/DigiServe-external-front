# File Upload Component - i18n Migration Guide

## Overview

The file-upload component has been updated to use ngx-translate for internationalization instead of hardcoded Arabic text. All user-facing strings are now externalized to translation files.

## Changes Made

### 1. Translation Files Created

New translation files have been added to the project:

```
public/assets/i18n/file-upload/
├── ar.json          # Arabic translations
├── en.json          # English translations
└── README.md        # Translation documentation
```

### 2. Component Updates

#### TypeScript Changes

- **Added TranslateService injection**:
  ```typescript
  private translate = inject(TranslateService);
  ```

- **Updated Input properties**:
  - `uploadZoneText` and `uploadZoneSubText` are now optional
  - If not provided, component uses i18n translations
  - If provided, custom text overrides translations

- **Added OnInit lifecycle hook**:
  - Initializes translations on component load
  - Responds to input changes

- **All hardcoded Arabic strings replaced** with translation keys:
  - Validation error messages
  - Status announcements
  - ARIA labels
  - Screen reader announcements

#### Template Changes

- Updated all ARIA labels to use `translate` pipe
- Status icons now use translated labels
- Button titles use translation keys

### 3. Translation Keys Structure

All translations use the `FILE_UPLOAD` namespace:

```
FILE_UPLOAD
├── UPLOAD_ZONE
│   ├── TITLE
│   ├── SUBTITLE
│   ├── CLICK_OR_DRAG
│   ├── CLICK_TO_SELECT
│   ├── SELECT_FILE
│   └── SELECT_FILES
├── STATUS
│   ├── PENDING
│   ├── UPLOADING
│   ├── UPLOADING_PROGRESS
│   ├── SUCCESS
│   ├── ERROR
│   ├── DOWNLOADING
│   └── DOWNLOADABLE
├── ACTIONS
│   ├── DOWNLOAD
│   ├── DELETE
│   └── UPLOAD
├── VALIDATION
│   ├── FILE_SIZE_EXCEEDED
│   ├── INVALID_FILE_TYPE
│   ├── MAX_FILES_EXCEEDED
│   ├── MAX_FILES_EXCEEDED_WITH_REMAINING
│   ├── FILE_ALREADY_EXISTS
│   └── CANNOT_DOWNLOAD_NO_ID
├── ERRORS
│   ├── UPLOAD_FAILED
│   ├── DOWNLOAD_FAILED
│   ├── DELETE_FAILED
│   └── LOAD_EXISTING_FAILED
├── ANNOUNCEMENTS
│   ├── FILE_REMOVED
│   ├── FILE_SELECTED_SINGLE
│   ├── FILE_SELECTED_MULTIPLE
│   ├── FILE_UPLOADED_SINGLE
│   ├── FILE_UPLOADED_MULTIPLE
│   ├── FILE_UPLOADING
│   ├── FILE_UPLOAD_SUCCESS
│   ├── FILE_UPLOAD_ERROR
│   ├── FILE_DOWNLOADING
│   ├── FILE_DOWNLOAD_SUCCESS
│   └── FILE_DOWNLOAD_ERROR
└── ARIA
    ├── VALIDATION_ERROR
    ├── FILE_LIST
    ├── UPLOAD_ZONE_DESCRIPTION
    ├── MODE_SINGLE
    └── MODE_MULTIPLE
```

## Migration Steps for Existing Code

### Step 1: Update Translation Files

If you're using a custom translation loader, ensure it includes the new file-upload translations:

```typescript
// In your app config or module
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}
```

### Step 2: Update Component Usage

#### Before (Hardcoded Text)
```html
<app-file-upload
  [uploadZoneText]="'ملفات لتحميل (اختياري)'"
  [uploadZoneSubText]="'الحد الأقصى لعدد الملفات هو 10...'"
  [(files)]="files">
</app-file-upload>
```

#### After (Using i18n)
```html
<!-- Option 1: Use default translations (recommended) -->
<app-file-upload
  [(files)]="files">
</app-file-upload>

<!-- Option 2: Override with custom text -->
<app-file-upload
  [uploadZoneText]="customTitle"
  [uploadZoneSubText]="customSubtitle"
  [(files)]="files">
</app-file-upload>
```

### Step 3: Language Switching

The component automatically responds to language changes via TranslateService:

```typescript
// In your component or service
constructor(private translate: TranslateService) {}

switchLanguage(lang: string) {
  this.translate.use(lang); // Component will update automatically
}
```

## Backward Compatibility

The component maintains backward compatibility:

- **Custom text inputs still work**: If you provide `uploadZoneText` or `uploadZoneSubText`, they will be used instead of translations
- **No breaking changes**: Existing implementations will continue to work
- **Gradual migration**: You can migrate to i18n gradually by removing custom text inputs

## Testing

### Test Language Switching

```typescript
it('should update text when language changes', () => {
  const fixture = TestBed.createComponent(FileUploadComponent);
  const component = fixture.componentInstance;
  
  translate.use('ar');
  fixture.detectChanges();
  expect(component.uploadZoneTextTranslated).toContain('ملفات');
  
  translate.use('en');
  fixture.detectChanges();
  expect(component.uploadZoneTextTranslated).toContain('Upload');
});
```

### Test Custom Text Override

```typescript
it('should use custom text when provided', () => {
  const fixture = TestBed.createComponent(FileUploadComponent);
  const component = fixture.componentInstance;
  
  component.uploadZoneText = 'Custom Upload Text';
  component.ngOnInit();
  fixture.detectChanges();
  
  expect(component.uploadZoneTextTranslated).toBe('Custom Upload Text');
});
```

## Adding New Languages

To add support for a new language (e.g., French):

1. Create `public/assets/i18n/file-upload/fr.json`
2. Copy the structure from `en.json`
3. Translate all values to French
4. Keep interpolation parameters unchanged: `{{fileName}}`, `{{maxSize}}`, etc.

Example:
```json
{
  "FILE_UPLOAD": {
    "UPLOAD_ZONE": {
      "TITLE": "Télécharger des fichiers (facultatif)",
      "SUBTITLE": "Maximum {{maxFileCount}} fichiers..."
    }
  }
}
```

## Benefits

1. **Maintainability**: All text in one place, easier to update
2. **Consistency**: Ensures consistent terminology across the app
3. **Scalability**: Easy to add new languages
4. **Accessibility**: Screen reader announcements are properly translated
5. **Flexibility**: Can still override with custom text when needed

## Troubleshooting

### Translations Not Showing

1. **Check translation files are loaded**:
   ```typescript
   this.translate.get('FILE_UPLOAD.UPLOAD_ZONE.TITLE').subscribe(
     text => console.log('Translation:', text)
   );
   ```

2. **Verify TranslateModule is imported**:
   ```typescript
   imports: [TranslateModule]
   ```

3. **Check default language is set**:
   ```typescript
   this.translate.setDefaultLang('ar');
   this.translate.use('ar');
   ```

### Custom Text Not Working

Ensure you're setting the input before `ngOnInit` runs:

```typescript
// In parent component
ngOnInit() {
  this.customUploadText = 'My Custom Text';
}
```

```html
<app-file-upload [uploadZoneText]="customUploadText"></app-file-upload>
```

## Support

For questions or issues related to i18n in the file-upload component:

1. Check the translation files in `public/assets/i18n/file-upload/`
2. Review the README.md in the translation folder
3. Consult the ngx-translate documentation: https://github.com/ngx-translate/core

## Future Enhancements

Potential improvements for future versions:

- [ ] Lazy load translation files for better performance
- [ ] Add translation caching
- [ ] Support for pluralization rules
- [ ] RTL-specific translations
- [ ] Translation fallback chain (e.g., ar-SA → ar → en)
