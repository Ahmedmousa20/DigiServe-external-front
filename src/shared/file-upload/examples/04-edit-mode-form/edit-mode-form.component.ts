import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '../../index';

/**
 * Edit Mode Form Example
 * 
 * This example demonstrates how to integrate FileUploadComponent with Angular Reactive Forms
 * in an edit scenario where existing files need to be loaded and new files can be added.
 * 
 * It shows how to:
 * - Integrate FileUploadComponent using formControlName
 * - Load existing files from attachment IDs when editing
 * - Synchronize form control value with uploaded files
 * - Handle form validation with file requirements
 * - Track upload completion for form submission
 * - Use ControlValueAccessor pattern for seamless form integration
 * 
 * This is ideal for edit forms where users can view existing files and upload new ones.
 */
@Component({
  selector: 'app-edit-mode-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FileUploadComponent
  ],
  templateUrl: './edit-mode-form.component.html',
  styleUrl: './edit-mode-form.component.scss'
})
export class EditModeFormComponent implements OnInit {
  /**
   * Reactive form with file upload integration
   * The attachmentIds control stores an array of server attachment IDs
   */
  editForm: FormGroup;

  /**
   * Track whether form has been submitted
   */
  submitted = false;

  /**
   * Track upload progress for UI feedback
   */
  uploadInProgress = false;

  /**
   * Simulated existing data for edit mode
   * In a real application, this would come from your backend API
   */
  existingData = {
    title: 'Workshop Application',
    description: 'Annual technology workshop for developers',
    // These are simulated attachment IDs that would come from your backend
    // In a real scenario, these IDs reference files already uploaded to the server
    attachmentIds: ['existing-file-1', 'existing-file-2']
  };

  constructor(private fb: FormBuilder) {
    // Initialize the reactive form with form controls
    this.editForm = this.fb.group({
      /**
       * Title field with required validation
       */
      title: ['', Validators.required],
      
      /**
       * Description field with required validation
       */
      description: ['', Validators.required],
      
      /**
       * Attachment IDs field integrated with FileUploadComponent
       * The FileUploadComponent implements ControlValueAccessor, so it can be used
       * with formControlName just like any other form control
       * 
       * Validators.required ensures at least one file is uploaded
       */
      attachmentIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    // Load existing data into the form (simulating edit mode)
    // In a real application, you would fetch this data from your backend
    this.loadExistingData();
  }

  /**
   * Load existing data into the form
   * This simulates fetching data from a backend API in edit mode
   */
  loadExistingData(): void {
    // Patch form values with existing data
    this.editForm.patchValue({
      title: this.existingData.title,
      description: this.existingData.description,
      // Setting attachmentIds will trigger FileUploadComponent's writeValue()
      // which will automatically load the files from the server
      attachmentIds: this.existingData.attachmentIds
    });

    console.log('Loaded existing data:', this.existingData);
  }

  /**
   * Handle upload complete event
   * This event is emitted when a file upload completes successfully
   * The form control is automatically updated by the FileUploadComponent
   * 
   * @param event - Contains the file item and server response
   */
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    
    // The FileUploadComponent automatically updates the form control value
    // with the new attachment ID via its ControlValueAccessor implementation
    
    // You can use this event to:
    // 1. Show success notifications
    // 2. Update UI state
    // 3. Enable form submission when all uploads complete
    
  }

  /**
   * Handle upload error event
   * This event is emitted when a file upload fails
   * 
   * @param event - Contains the file item and error details
   */
  onUploadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Upload error:', event);
    
    // Handle upload errors:
    // 1. Show error notifications to user
    // 2. Prevent form submission until error is resolved
    // 3. Log errors for debugging
    
    const errorMessage = event.error?.error?.message || event.error?.message || 'Unknown error';
    console.error(`Failed to upload ${event.file.name}: ${errorMessage}`);
  }

  /**
   * Handle file removed event
   * This event is emitted when user removes a file
   * The form control is automatically updated by the FileUploadComponent
   * 
   * @param file - The file that was removed
   */
  onFileRemoved(file: FileUploadItem): void {
    console.log('File removed:', file);
    
    // The FileUploadComponent automatically updates the form control value
    // by removing the attachment ID via its ControlValueAccessor implementation
    
    // You can use this event to:
    // 1. Update UI state
    // 2. Revalidate form
    // 3. Show notifications
    
  }

  /**
   * Handle files selected event
   * This event is emitted when files are selected and validated
   * In auto-upload mode, files are automatically uploaded after this event
   * 
   * @param files - Array of native File objects that passed validation
   */
  onFilesSelected(files: File[]): void {
    
    // Set upload in progress flag
    this.uploadInProgress = true;
    
    // In auto-upload mode, the component automatically starts uploading
    // You can use this event to:
    // 1. Show loading indicators
    // 2. Disable form submission until uploads complete
    // 3. Update UI state
  }

  /**
   * Submit the form
   * Validates the form and processes the data
   */
  onSubmit(): void {
    this.submitted = true;

    // Check if form is valid
    if (this.editForm.invalid) {
      
      // Mark all fields as touched to show validation errors
      Object.keys(this.editForm.controls).forEach(key => {
        this.editForm.get(key)?.markAsTouched();
      });
      
      return;
    }

    // Check if uploads are still in progress
    if (this.uploadInProgress) {
      return;
    }

    // Get form values
    const formData = this.editForm.value;
    

    
    // Here you would typically:
    // 1. Send the form data to your backend API
    // 2. Include the attachment IDs in your request
    // 3. Handle success/error responses
    // 4. Navigate to another page or show success message
    
    // Example API call structure:
    // this.apiService.updateWorkshop(formData).subscribe({
    //   next: (response) => {
    //     console.log('Workshop updated successfully:', response);
    //     this.router.navigate(['/workshops']);
    //   },
    //   error: (error) => {
    //     console.error('Failed to update workshop:', error);
    //   }
    // });
  }

  /**
   * Reset the form to initial state
   */
  onReset(): void {
    this.submitted = false;
    this.uploadInProgress = false;
    
    // Reset form to initial values
    this.editForm.reset();
    
    // Reload existing data
    this.loadExistingData();
    
    console.log('Form reset to initial state');
  }

  /**
   * Check if a form field has an error and should display validation message
   * 
   * @param fieldName - Name of the form field
   * @returns True if field is invalid and has been touched or form was submitted
   */
  hasError(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || this.submitted));
  }

  /**
   * Get error message for a form field
   * 
   * @param fieldName - Name of the form field
   * @returns Error message string
   */
  getErrorMessage(fieldName: string): string {
    const field = this.editForm.get(fieldName);
    
    if (!field || !field.errors) {
      return '';
    }

    if (field.errors['required']) {
      // Customize error messages based on field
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
