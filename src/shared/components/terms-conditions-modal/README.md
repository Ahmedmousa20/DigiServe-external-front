# Terms and Conditions Modal Component

A reusable modal component that displays terms and conditions from the backend service.

## Features

- Fetches terms and conditions from the API
- Responsive design with dark mode support
- Loading and error states
- Scrollable content area
- Accept/Close actions

## Usage

### Using the Service (Recommended)

```typescript
import { TermsConditionsModalService } from '@shared/services/terms-conditions-modal.service';

constructor(private termsModalService: TermsConditionsModalService) {}

openTermsModal() {
  this.termsModalService.openTermsModal().subscribe(result => {
    if (result === true) {
      // User accepted terms
      console.log('Terms accepted');
    }
  });
}
```

### Direct Component Usage

```typescript
import { MatDialog } from '@angular/material/dialog';
import { TermsConditionsModalComponent } from '@shared/components/terms-conditions-modal/terms-conditions-modal.component';

constructor(private dialog: MatDialog) {}

openTermsModal() {
  const dialogRef = this.dialog.open(TermsConditionsModalComponent, {
    width: '90vw',
    maxWidth: '800px',
    maxHeight: '90vh'
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result === true) {
      // User accepted terms
    }
  });
}
```

## Dependencies

- Angular Material Dialog
- Terms and Conditions Service
- Translation Service (ngx-translate)

## Styling

The component uses CSS custom properties for theming and includes dark mode support. Modal panel styles are defined in the global styles.scss file with the class `.terms-modal-panel`.