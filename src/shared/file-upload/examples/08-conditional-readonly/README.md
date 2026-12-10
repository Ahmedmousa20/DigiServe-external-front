# Conditional Readonly Mode Example

## Overview

This example demonstrates how to implement permission-based mode switching for the FileUploadComponent. It shows how to dynamically toggle between edit and readonly modes based on user permissions, roles, workflow states, or other business rules while maintaining file list state across mode changes.

## Use Case

This pattern is essential for applications that require different levels of file access based on:

- **User Roles**: Administrators can edit documents, while viewers can only view and download
- **Workflow States**: Documents in "draft" state are editable, but "submitted" or "approved" documents become readonly
- **Time-Based Access**: Documents are editable before a deadline, then automatically become readonly
- **Ownership**: Document owners can edit their files, while collaborators can only view and download
- **Approval Processes**: Documents under review are readonly for submitters but editable for reviewers

## Key Features

- ✅ Dynamic mode switching between edit and readonly based on permissions
- ✅ Integration with permission/authorization services
- ✅ File list state preservation across mode changes
- ✅ Download functionality available in both modes
- ✅ Toast notifications for mode changes and file operations
- ✅ Form integration with conditional readonly
- ✅ Reactive permission updates without page reload
- ✅ Multiple permission scenarios (admin, viewer, owner, expired)

## Implementation

### TypeScript Component

```typescript
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '../../index';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Mock Permission Service
 * In a real application, inject your actual permission/auth service
 */
class MockPermissionService {
  private canEditSubject = new BehaviorSubject<boolean>(true);
  canEdit$: Observable<boolean> = this.canEditSubject.asObservable();
  
  get canEdit(): boolean {
    return this.canEditSubject.value;
  }
  
  toggleEditPermission(): void {
    this.canEditSubject.next(!this.canEditSubject.value);
  }
  
  setEditPermission(canEdit: boolean): void {
    this.canEditSubject.next(canEdit);
  }
}

@Component({
  selector: 'app-conditional-readonly',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FileUploadComponent
  ],
  templateUrl: './conditional-readonly.component.html',
  styleUrl: './conditional-readonly.component.scss'
})
export class ConditionalReadonlyComponent implements OnInit {
  // Permission service instance
  permissionService = new MockPermissionService();
  
  // Observable stream of edit permission
  canEdit$: Observable<boolean> = this.permissionService.canEdit$;
  
  // Current edit permission state
  canEdit = true;
  
  // Reactive form with file upload
  documentForm: FormGroup;
  
  // Toast notification state
  toastMessage: string | null = null;
  toastType: 'success' | 'info' | 'warning' | 'error' = 'info';

  constructor(private fb: FormBuilder) {
    this.documentForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      attachmentIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    // Subscribe to permission changes
    this.canEdit$.subscribe(canEdit => {
      this.canEdit = canEdit;
      
      // Show toast notification when permission changes
      if (canEdit) {
        this.showToast('Edit mode enabled. You can now upload and remove files.', 'success');
      } else {
        this.showToast('Readonly mode enabled. Files are view-only.', 'info');
      }
    });

    // Load existing document data
    this.loadExistingDocument();
  }

  loadExistingDocument(): void {
    // Load existing files from backend
    this.documentForm.patchValue({
      title: 'Project Proposal Document',
      description: 'Q4 2024 Strategic Initiative Proposal',
      attachmentIds: ['doc-att-001', 'doc-att-002']
    });
  }

  togglePermission(): void {
    this.permissionService.toggleEditPermission();
  }

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    this.showToast(`File "${event.file.name}" uploaded successfully`, 'success');
  }

  onFileRemoved(file: FileUploadItem): void {
    this.showToast(`File "${file.name}" removed`, 'info');
  }

  onDownloadComplete(file: FileUploadItem): void {
    this.showToast(`Download complete: "${file.name}"`, 'success');
  }

  onSubmit(): void {
    if (!this.canEdit) {
      this.showToast('You do not have permission to save changes', 'warning');
      return;
    }

    if (this.documentForm.invalid) {
      this.showToast('Please fill in all required fields', 'error');
      return;
    }

    const formData = this.documentForm.value;
    console.log('Form submitted:', formData);
    this.showToast('Document saved successfully', 'success');
  }

  showToast(message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info'): void {
    this.toastMessage = message;
    this.toastType = type;
    
    setTimeout(() => {
      this.dismissToast();
    }, 3000);
  }

  dismissToast(): void {
    this.toastMessage = null;
  }
}
```

### HTML Template

```html
<div class="conditional-readonly-example">
  <!-- Permission Control Panel -->
  <div class="permission-panel">
    <h3>Permission Control (Demo)</h3>
    <p class="permission-status">
      Current Mode: 
      <span [class.edit-mode]="canEdit" [class.readonly-mode]="!canEdit">
        {{ canEdit ? 'Edit Mode' : 'Readonly Mode' }}
      </span>
    </p>
    
    <button type="button" (click)="togglePermission()">
      Toggle Permission
    </button>
  </div>

  <!-- Document Form -->
  <form [formGroup]="documentForm" (ngSubmit)="onSubmit()">
    <div class="form-group">
      <label for="title">Document Title *</label>
      <input 
        type="text" 
        id="title" 
        formControlName="title"
        [readonly]="!canEdit">
    </div>

    <div class="form-group">
      <label for="description">Description *</label>
      <textarea 
        id="description" 
        formControlName="description"
        [readonly]="!canEdit"></textarea>
    </div>

    <!-- File Upload Component with Conditional Readonly -->
    <div class="form-group">
      <label>Attachments *</label>
      
      <!-- 
        Key Configuration:
        - [readonly]="!canEdit" - Dynamically switches modes
        - [autoUpload]="true" - Auto-upload when in edit mode
        - [enableDownload]="true" - Enable download in both modes
        - formControlName="attachmentIds" - Form integration
      -->
      <app-file-upload
        [readonly]="!canEdit"
        [autoUpload]="true"
        [multiple]="true"
        [maxFileCount]="5"
        [enableDownload]="true"
        formControlName="attachmentIds"
        (uploadComplete)="onUploadComplete($event)"
        (fileRemoved)="onFileRemoved($event)"
        (downloadComplete)="onDownloadComplete($event)">
      </app-file-upload>
      
      <!-- Mode Indicator -->
      <div class="mode-indicator" [class.edit-mode]="canEdit">
        <span *ngIf="canEdit">
          ✏️ Edit Mode: You can upload new files and remove existing ones
        </span>
        <span *ngIf="!canEdit">
          👁️ Readonly Mode: Files are view-only, but you can download them
        </span>
      </div>
    </div>

    <!-- Form Actions -->
    <button type="submit" [disabled]="!canEdit">
      {{ canEdit ? 'Save Document' : 'Save (Readonly Mode)' }}
    </button>
  </form>

  <!-- Toast Notification -->
  <div 
    class="toast-notification" 
    *ngIf="toastMessage"
    [class.toast-success]="toastType === 'success'"
    [class.toast-info]="toastType === 'info'"
    [class.toast-warning]="toastType === 'warning'"
    [class.toast-error]="toastType === 'error'">
    <span>{{ toastMessage }}</span>
    <button (click)="dismissToast()">×</button>
  </div>
</div>
```

## How to Use

### Step 1: Create a Permission Service

Create a service that manages user permissions. This service should:
- Check user roles from your authentication service
- Verify permissions against your backend API
- Provide an observable stream of permission changes
- Cache permission results for performance

```typescript
@Injectable({ providedIn: 'root' })
export class PermissionService {
  private canEditSubject = new BehaviorSubject<boolean>(false);
  canEdit$ = this.canEditSubject.asObservable();

  constructor(
    private authService: AuthService,
    private http: HttpClient
  ) {
    // Initialize permissions based on current user
    this.loadPermissions();
  }

  async loadPermissions(): Promise<void> {
    const user = await this.authService.getCurrentUser();
    const canEdit = await this.checkEditPermission(user);
    this.canEditSubject.next(canEdit);
  }

  async checkEditPermission(user: User): Promise<boolean> {
    // Check against backend API
    return this.http.get<boolean>(`/api/permissions/edit`).toPromise();
  }
}
```

### Step 2: Inject Permission Service in Component

```typescript
export class YourComponent implements OnInit {
  canEdit$ = this.permissionService.canEdit$;
  canEdit = false;

  constructor(private permissionService: PermissionService) {}

  ngOnInit(): void {
    this.canEdit$.subscribe(canEdit => {
      this.canEdit = canEdit;
    });
  }
}
```

### Step 3: Bind Readonly State to Permission

```html
<app-file-upload
  [readonly]="!canEdit"
  [autoUpload]="true"
  [enableDownload]="true"
  formControlName="attachmentIds">
</app-file-upload>
```

### Step 4: Handle Mode Changes

```typescript
ngOnInit(): void {
  this.canEdit$.subscribe(canEdit => {
    this.canEdit = canEdit;
    
    // Provide user feedback
    if (canEdit) {
      this.showNotification('Edit mode enabled');
    } else {
      this.showNotification('Readonly mode - view only');
    }
  });
}
```

## Maintaining State Across Mode Changes

The FileUploadComponent automatically maintains the file list when switching between modes:

### When Switching to Readonly Mode:
- Upload zone is hidden
- Remove buttons are hidden
- Download buttons remain visible
- Existing files remain displayed
- Form control value is preserved

### When Switching to Edit Mode:
- Upload zone is shown
- Remove buttons are shown
- Download buttons remain visible
- Previously loaded files are still displayed
- Users can add new files or remove existing ones

### Form Control Synchronization:
```typescript
// The form control value (attachment IDs) is preserved
this.documentForm.patchValue({
  attachmentIds: ['file-1', 'file-2', 'file-3']
});

// When mode changes, the files remain loaded
// Only the UI controls (upload/remove) are hidden/shown
```

## Permission Service Integration Patterns

### Pattern 1: Role-Based Access Control (RBAC)

```typescript
export class PermissionService {
  canEdit$ = this.authService.user$.pipe(
    map(user => user.role === 'admin' || user.role === 'editor')
  );
}
```

### Pattern 2: Workflow State-Based Access

```typescript
export class DocumentService {
  canEdit$ = this.document$.pipe(
    map(doc => doc.status === 'draft' || doc.status === 'in_review')
  );
}
```

### Pattern 3: Time-Based Access

```typescript
export class PermissionService {
  canEdit$ = this.document$.pipe(
    map(doc => {
      const deadline = new Date(doc.deadline);
      const now = new Date();
      return now < deadline;
    })
  );
}
```

### Pattern 4: Ownership-Based Access

```typescript
export class PermissionService {
  canEdit$ = combineLatest([
    this.authService.user$,
    this.document$
  ]).pipe(
    map(([user, doc]) => doc.ownerId === user.id)
  );
}
```

## Real-World Integration Example

```typescript
@Component({
  selector: 'app-document-editor',
  template: `
    <app-file-upload
      [readonly]="!(canEdit$ | async)"
      [autoUpload]="true"
      [enableDownload]="true"
      formControlName="attachmentIds">
    </app-file-upload>
  `
})
export class DocumentEditorComponent implements OnInit {
  canEdit$: Observable<boolean>;
  documentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private documentService: DocumentService,
    private route: ActivatedRoute
  ) {
    this.documentForm = this.fb.group({
      title: ['', Validators.required],
      attachmentIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    const documentId = this.route.snapshot.params['id'];
    
    // Load document
    this.documentService.getDocument(documentId).subscribe(doc => {
      this.documentForm.patchValue({
        title: doc.title,
        attachmentIds: doc.attachmentIds
      });
    });

    // Determine edit permission based on multiple factors
    this.canEdit$ = combineLatest([
      this.authService.user$,
      this.documentService.document$
    ]).pipe(
      map(([user, doc]) => {
        // Check if user is admin
        if (user.role === 'admin') return true;
        
        // Check if user is owner
        if (doc.ownerId === user.id) {
          // Check if document is still editable
          return doc.status === 'draft';
        }
        
        // Check if deadline has passed
        const deadline = new Date(doc.deadline);
        if (new Date() > deadline) return false;
        
        // Default to readonly
        return false;
      })
    );
  }
}
```

## Best Practices

1. **Always Provide User Feedback**: Show toast notifications or status indicators when mode changes
2. **Preserve Form Data**: Ensure form control values are maintained across mode changes
3. **Enable Download in Both Modes**: Users should be able to download files even in readonly mode
4. **Disable Form Submission**: Prevent form submission when in readonly mode to avoid confusion
5. **Use Observables**: Subscribe to permission changes for real-time updates without page reload
6. **Handle Permission Errors**: Gracefully handle cases where permission checks fail
7. **Cache Permissions**: Cache permission results to avoid excessive API calls
8. **Audit Permission Changes**: Log when users switch between modes for security auditing

## Common Pitfalls to Avoid

❌ **Don't forget to enable download in readonly mode**
```html
<!-- Wrong: Users can't download files in readonly mode -->
<app-file-upload [readonly]="true"></app-file-upload>

<!-- Correct: Enable download in readonly mode -->
<app-file-upload [readonly]="true" [enableDownload]="true"></app-file-upload>
```

❌ **Don't reset form when mode changes**
```typescript
// Wrong: This clears the file list
this.canEdit$.subscribe(canEdit => {
  if (!canEdit) {
    this.documentForm.reset(); // ❌ Don't do this
  }
});

// Correct: Just update the mode, keep the data
this.canEdit$.subscribe(canEdit => {
  this.canEdit = canEdit; // ✅ Just track the state
});
```

❌ **Don't allow form submission in readonly mode**
```html
<!-- Wrong: Button is enabled in readonly mode -->
<button type="submit">Save</button>

<!-- Correct: Disable button in readonly mode -->
<button type="submit" [disabled]="!canEdit">Save</button>
```

## Related Examples

- [03-readonly-mode](../03-readonly-mode/README.md) - Basic readonly mode without conditional logic
- [04-edit-mode-form](../04-edit-mode-form/README.md) - Form integration with file upload
- [02-multiple-auto-upload](../02-multiple-auto-upload/README.md) - Auto-upload functionality

## Troubleshooting

### Files disappear when switching modes
**Solution**: Ensure you're not resetting the form or clearing the file list when mode changes. The component automatically preserves files.

### Download doesn't work in readonly mode
**Solution**: Make sure `[enableDownload]="true"` is set on the component.

### Permission changes don't reflect immediately
**Solution**: Use observables and the async pipe to ensure reactive updates. Avoid caching permission state in component properties.

### Form submits even in readonly mode
**Solution**: Add `[disabled]="!canEdit"` to your submit button and check permissions in the submit handler.
