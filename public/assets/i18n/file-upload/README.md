# File Upload Component Translations

This folder contains translation files for the shared file-upload component.

## Structure

```
file-upload/
├── ar.json  # Arabic translations
├── en.json  # English translations
└── README.md
```

## Translation Keys

### UPLOAD_ZONE
- `TITLE`: Main text displayed in the upload zone (drag-drop mode)
- `BUTTON_LABEL`: Button text for simple upload mode (when drag-drop is disabled)
- `SUBTITLE`: Sub-text with file requirements (supports interpolation)
- `CLICK_OR_DRAG`: Text for drag-drop enabled mode
- `CLICK_TO_SELECT`: Text for click-only mode
- `SELECT_FILE`: ARIA label for single file mode
- `SELECT_FILES`: ARIA label for multiple file mode

### STATUS
- `PENDING`: File is waiting to be uploaded
- `UPLOADING`: File is currently uploading
- `UPLOADING_PROGRESS`: Upload progress with percentage (supports interpolation)
- `SUCCESS`: File uploaded successfully
- `ERROR`: File upload failed
- `DOWNLOADING`: File is being downloaded
- `DOWNLOADABLE`: File can be downloaded

### ACTIONS
- `DOWNLOAD`: Download button label
- `DELETE`: Delete button label
- `UPLOAD`: Upload button label

### VALIDATION
Error messages for file validation:
- `FILE_SIZE_EXCEEDED`: File exceeds maximum size
- `INVALID_FILE_TYPE`: File type not accepted
- `MAX_FILES_EXCEEDED`: Maximum file count reached
- `MAX_FILES_EXCEEDED_WITH_REMAINING`: Shows remaining slots
- `FILE_ALREADY_EXISTS`: Single file mode with existing file
- `CANNOT_DOWNLOAD_NO_ID`: Download attempted without attachment ID

### ERRORS
Server/system error messages:
- `UPLOAD_FAILED`: Generic upload failure
- `DOWNLOAD_FAILED`: Download operation failed
- `DELETE_FAILED`: Delete operation failed
- `LOAD_EXISTING_FAILED`: Failed to load existing files

### ANNOUNCEMENTS
Screen reader announcements for accessibility:
- `FILE_REMOVED`: File was removed
- `FILE_SELECTED_SINGLE`: One file selected
- `FILE_SELECTED_MULTIPLE`: Multiple files selected
- `FILE_UPLOADED_SINGLE`: One file uploaded
- `FILE_UPLOADED_MULTIPLE`: Multiple files uploaded
- `FILE_UPLOADING`: File upload started
- `FILE_UPLOAD_SUCCESS`: File upload completed
- `FILE_UPLOAD_ERROR`: File upload failed
- `FILE_DOWNLOADING`: File download started
- `FILE_DOWNLOAD_SUCCESS`: File download completed
- `FILE_DOWNLOAD_ERROR`: File download failed

### ARIA
Accessibility labels and descriptions:
- `VALIDATION_ERROR`: Prefix for validation error announcements
- `FILE_LIST`: Label for file list
- `UPLOAD_ZONE_DESCRIPTION`: Detailed description of upload zone
- `MODE_SINGLE`: Single file mode text
- `MODE_MULTIPLE`: Multiple file mode text

## Interpolation Parameters

Some translation keys support dynamic values:

- `{{maxFileCount}}`: Maximum number of files allowed
- `{{maxFileSize}}`: Maximum file size in MB
- `{{fileName}}`: Name of the file
- `{{maxSize}}`: Maximum size value
- `{{acceptedTypes}}`: List of accepted file types
- `{{progress}}`: Upload progress percentage
- `{{count}}`: Number of files
- `{{remainingSlots}}`: Number of remaining file slots
- `{{mode}}`: Upload mode (single/multiple)
- `{{maxCount}}`: Maximum file count
- `{{types}}`: Accepted file types
- `{{dragDropText}}`: Drag and drop instruction text
- `{{message}}`: Error message

## Usage in Component

```typescript
// Import TranslateService
constructor(private translate: TranslateService) {}

// Use translation keys
this.translate.get('FILE_UPLOAD.UPLOAD_ZONE.TITLE').subscribe(text => {
  this.uploadZoneText = text;
});

// With interpolation
this.translate.get('FILE_UPLOAD.VALIDATION.FILE_SIZE_EXCEEDED', {
  fileName: file.name,
  maxSize: this.maxFileSize / (1024 * 1024)
}).subscribe(message => {
  this.addError(message);
});
```

## Adding New Languages

To add a new language:

1. Create a new JSON file (e.g., `fr.json` for French)
2. Copy the structure from `en.json`
3. Translate all values to the target language
4. Ensure interpolation parameters remain unchanged (e.g., `{{fileName}}`)
5. Test all translation keys in the component

## Notes

- All translation keys use the `FILE_UPLOAD` namespace prefix
- Interpolation parameters use double curly braces: `{{paramName}}`
- ARIA labels should be descriptive for screen reader users
- Keep translations concise for UI elements
- Error messages should be clear and actionable
