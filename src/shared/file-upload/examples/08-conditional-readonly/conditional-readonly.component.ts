import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '../../index';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Mock Permission Service
 * 
 * This service simulates a real permission/authorization service
 * that would check user roles and permissions from your backend.
 * 
 * In a real application, this would:
 * - Check user roles from authentication service
 * - Verify permissions against backend API
 * - Handle permission changes in real-time
 * - Cache permission results for performance
 */
class MockPermissionService {
  /**
   * BehaviorSubject to track edit permission state
   * Allows components to subscribe to permission changes
   */
  private canEditSubject = new BehaviorSubject<boolean>(true);

  /**
   * Observable stream of edit permission state
   * Components can subscribe to this to react to permission changes
   */
  canEdit$: Observable<boolean> = this.canEditSubject.asObservable();

  /**
   * Get current edit permission state
   * @returns True if user has edit permission
   */
  get canEdit(): boolean {
    return this.canEditSubject.value;
  }

  /**
   * Toggle edit permission (for demo purposes)
   * In a real app, permissions would be determined by backend
   */
  toggleEditPermission(): void {
    this.canEditSubject.next(!this.canEditSubject.value);
  }

  /**
   * Set edit permission explicitly
   * @param canEdit - Whether user should have edit permission
   */
  setEditPermission(canEdit: boolean): void {
    this.canEditSubject.next(canEdit);
  }

  /**
   * Simulate checking permission from backend
   * In a real app, this would make an API call
   * 
   * @param permission - Permission name to check
   * @returns Promise resolving to permission state
   */
  async checkPermission(permission: string): Promise<boolean> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // In real app: return this.http.get<boolean>(`/api/permissions/${permission}`).toPromise();
    return this.canEdit;
  }
}

/**
 * Conditional Readonly Example
 * 
 * This example demonstrates permission-based mode switching for the FileUploadComponent.
 * It shows how to:
 * - Toggle between edit and readonly modes based on user permissions
 * - Integrate with permission/authorization services
 * - Maintain file list state across mode changes
 * - Enable download functionality in both modes
 * - Provide UI feedback when mode changes (toast notifications)
 * - Handle form integration with conditional readonly
 * - Preserve user data when switching modes
 * 
 * This is ideal for scenarios where:
 * - Different users have different access levels (admin vs viewer)
 * - Documents have workflow states (draft = editable, submitted = readonly)
 * - Time-based access control (editable before deadline, readonly after)
 * - Role-based access control (owner can edit, others can only view)
 */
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
  /**
   * Mock permission service instance
   * In a real application, this would be injected via dependency injection
   */
  permissionService = new MockPermissionService();

  /**
   * Observable stream of edit permission
   * Components can subscribe to react to permission changes
   */
  canEdit$: Observable<boolean> = this.permissionService.canEdit$;

  /**
   * Current edit permission state
   * Used for synchronous checks in the template
   */
  canEdit = true;

  /**
   * Reactive form with file upload integration
   * The form remains the same regardless of readonly mode
   * Only the FileUploadComponent's behavior changes
   */
  documentForm: FormGroup;

  /**
   * Track whether form has been submitted
   */
  submitted = false;

  /**
   * Store toast notification messages
   * Displayed when mode changes or other events occur
   */
  toastMessage: string | null = null;

  /**
   * Toast notification type for styling
   */
  toastType: 'success' | 'info' | 'warning' | 'error' = 'info';

  /**
   * Simulated existing document data
   * In a real application, this would come from your backend API
   */
  existingDocument = {
    title: 'Project Proposal Document',
    description: 'Q4 2024 Strategic Initiative Proposal',
    status: 'draft', // draft, submitted, approved, rejected
    // Existing attachment IDs from server
    attachmentIds: ['doc-att-001', 'doc-att-002']
  };

  constructor(private fb: FormBuilder) {
    // Initialize the reactive form
    this.documentForm = this.fb.group({
      /**
       * Document title field
       */
      title: ['', Validators.required],
      
      /**
       * Document description field
       */
      description: ['', Validators.required],
      
      /**
       * Attachment IDs field integrated with FileUploadComponent
       * The readonly state of the FileUploadComponent is controlled by [readonly] input
       * but the form control itself remains active to maintain data
       */
      attachmentIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    // Subscribe to permission changes
    // This allows the component to react when permissions change
    this.canEdit$.subscribe(canEdit => {
      this.canEdit = canEdit;
      
      // Show toast notification when permission changes
      if (canEdit) {
        this.showToast('Edit mode enabled. You can now upload and remove files.', 'success');
      } else {
        this.showToast('Readonly mode enabled. Files are view-only.', 'info');
      }
      
      // Optionally disable/enable form controls based on permission
      // This prevents form submission when in readonly mode
      if (canEdit) {
        this.documentForm.enable();
      } else {
        // Keep form enabled but prevent submission
        // This allows users to still interact with the form (e.g., copy text)
        // but the submit button will be disabled
      }
    });

    // Load existing document data
    this.loadExistingDocument();
  }

  /**
   * Load existing document data into the form
   * This simulates fetching data from a backend API
   */
  loadExistingDocument(): void {
    // Patch form values with existing data
    this.documentForm.patchValue({
      title: this.existingDocument.title,
      description: this.existingDocument.description,
      // Setting attachmentIds will trigger FileUploadComponent's writeValue()
      // which will automatically load the files from the server
      attachmentIds: this.existingDocument.attachmentIds
    });

    console.log('Loaded existing document:', this.existingDocument);
  }

  /**
   * Toggle edit permission (for demo purposes)
   * In a real application, permissions would be determined by:
   * - User roles from authentication service
   * - Document workflow state
   * - Time-based rules (e.g., deadline passed)
   * - Backend permission checks
   */
  togglePermission(): void {
    this.permissionService.toggleEditPermission();
    
    console.log('Permission toggled. Can edit:', this.permissionService.canEdit);
  }

  /**
   * Simulate different permission scenarios
   * These demonstrate common real-world use cases
   */
  simulateScenario(scenario: 'admin' | 'viewer' | 'owner' | 'expired'): void {
    switch (scenario) {
      case 'admin':
        // Admin users typically have full edit access
        this.permissionService.setEditPermission(true);
        this.showToast('Simulating admin user - full edit access', 'success');
        break;
        
      case 'viewer':
        // Viewer users can only view and download files
        this.permissionService.setEditPermission(false);
        this.showToast('Simulating viewer user - readonly access', 'info');
        break;
        
      case 'owner':
        // Document owner has edit access
        this.permissionService.setEditPermission(true);
        this.showToast('Simulating document owner - edit access', 'success');
        break;
        
      case 'expired':
        // Time-based restriction (e.g., deadline passed)
        this.permissionService.setEditPermission(false);
        this.showToast('Simulating expired deadline - readonly access', 'warning');
        break;
    }
  }

  /**
   * Handle upload complete event
   * This event is emitted when a file upload completes successfully
   * Only triggered when in edit mode
   * 
   * @param event - Contains the file item and server response
   */
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    
    // Show success notification
    this.showToast(`File "${event.file.name}" uploaded successfully`, 'success');
    
    // The form control is automatically updated by the FileUploadComponent
  }

  /**
   * Handle upload error event
   * This event is emitted when a file upload fails
   * Only triggered when in edit mode
   * 
   * @param event - Contains the file item and error details
   */
  onUploadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Upload error:', event);
    
    const errorMessage = event.error?.error?.message || event.error?.message || 'Unknown error';
    
    // Show error notification
    this.showToast(`Failed to upload "${event.file.name}": ${errorMessage}`, 'error');
  }

  /**
   * Handle file removed event
   * This event is emitted when user removes a file
   * Only triggered when in edit mode
   * 
   * @param file - The file that was removed
   */
  onFileRemoved(file: FileUploadItem): void {
    console.log('File removed:', file);
    
    // Show info notification
    this.showToast(`File "${file.name}" removed`, 'info');
    
    console.log('Current form value after removal:', this.documentForm.value);
  }

  /**
   * Handle download started event
   * This event is emitted when a file download is initiated
   * Available in both edit and readonly modes
   * 
   * @param file - The file being downloaded
   */
  onDownloadStarted(file: FileUploadItem): void {
    
    // Show info notification
    this.showToast(`Downloading "${file.name}"...`, 'info');
  }

  /**
   * Handle download complete event
   * This event is emitted when a file download completes successfully
   * Available in both edit and readonly modes
   * 
   * @param file - The file that was downloaded
   */
  onDownloadComplete(file: FileUploadItem): void {
    
    // Show success notification
    this.showToast(`Download complete: "${file.name}"`, 'success');
  }

  /**
   * Handle download error event
   * This event is emitted when a file download fails
   * Available in both edit and readonly modes
   * 
   * @param event - Contains the file and error details
   */
  onDownloadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Download error:', event);
    
    const errorMessage = event.error?.error?.message || event.error?.message || 'Download failed';
    
    // Show error notification
    this.showToast(`Failed to download "${event.file.name}": ${errorMessage}`, 'error');
  }

  /**
   * Submit the form
   * Only allowed when user has edit permission
   */
  onSubmit(): void {
    // Prevent submission if user doesn't have edit permission
    if (!this.canEdit) {
      this.showToast('You do not have permission to save changes', 'warning');
      return;
    }

    this.submitted = true;

    // Check if form is valid
    if (this.documentForm.invalid) {
      
      // Mark all fields as touched to show validation errors
      Object.keys(this.documentForm.controls).forEach(key => {
        this.documentForm.get(key)?.markAsTouched();
      });
      
      this.showToast('Please fill in all required fields', 'error');
      return;
    }

    // Get form values
    const formData = this.documentForm.value;
    

    
    // Show success notification
    this.showToast('Document saved successfully', 'success');
    
    // Here you would typically:
    // 1. Send the form data to your backend API
    // 2. Include the attachment IDs in your request
    // 3. Handle success/error responses
    // 4. Navigate to another page or update UI
  }

  /**
   * Show toast notification
   * Displays a temporary message to the user
   * 
   * @param message - The message to display
   * @param type - The type of notification (success, info, warning, error)
   */
  showToast(message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info'): void {
    this.toastMessage = message;
    this.toastType = type;
    
    // Auto-dismiss toast after 3 seconds
    setTimeout(() => {
      this.dismissToast();
    }, 3000);
  }

  /**
   * Dismiss the current toast notification
   */
  dismissToast(): void {
    this.toastMessage = null;
  }

  /**
   * Check if a form field has an error and should display validation message
   * 
   * @param fieldName - Name of the form field
   * @returns True if field is invalid and has been touched or form was submitted
   */
  hasError(fieldName: string): boolean {
    const field = this.documentForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || this.submitted));
  }

  /**
   * Get error message for a form field
   * 
   * @param fieldName - Name of the form field
   * @returns Error message string
   */
  getErrorMessage(fieldName: string): string {
    const field = this.documentForm.get(fieldName);
    
    if (!field || !field.errors) {
      return '';
    }

    if (field.errors['required']) {
      switch (fieldName) {
        case 'title':
          return 'Title is required';
        case 'description':
          return 'Description is required';
        case 'attachmentIds':
          return 'At least one file is required';
        default:
          return 'This field is required';
      }
    }

    return 'Invalid value';
  }
}
