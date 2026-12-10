import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem } from '../../index';

/**
 * Readonly Mode Example
 * 
 * This example demonstrates the FileUploadComponent in readonly mode.
 * It shows how to:
 * - Display files in view-only mode without upload/remove capabilities
 * - Load existing files from server using attachment IDs
 * - Enable file download functionality
 * - Handle download events (started, complete, error)
 * - Provide error handling for failed downloads
 * - Show file information (name, size, type) in readonly mode
 * 
 * This is ideal for scenarios where users need to view and download files
 * but should not be able to upload new files or remove existing ones.
 */
@Component({
  selector: 'app-readonly-mode',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './readonly-mode.component.html',
  styleUrl: './readonly-mode.component.scss'
})
export class ReadonlyModeComponent implements OnInit {
  /**
   * Array to store the files loaded from the server
   * In readonly mode, this is populated by loadExistingFiles()
   */
  existingFiles: FileUploadItem[] = [];

  /**
   * Mock attachment IDs representing files already uploaded to the server
   * In a real application, these would come from:
   * - API response when loading a record
   * - Route parameters
   * - Form data
   * - Database query results
   */
  mockAttachmentIds: string[] = [
    'att_1234567890abcdef',
    'att_0987654321fedcba',
    'att_abcdef1234567890'
  ];

  /**
   * Track download statistics
   * Useful for showing download activity to users
   */
  downloadStats = {
    total: 0,
    successful: 0,
    failed: 0,
    inProgress: 0
  };

  /**
   * Store download error messages
   * Displayed to users when downloads fail
   */
  downloadErrors: Array<{ fileName: string; message: string }> = [];

  /**
   * Component initialization
   * Load existing files from attachment IDs when component is created
   */
  ngOnInit(): void {
    // In a real application, you would fetch attachment IDs from:
    // - API endpoint
    // - Route resolver
    // - Parent component input
    // - Form control value
    
    // For this example, we simulate loading files after a short delay
    // to demonstrate the loading state
    setTimeout(() => {
      this.loadFiles();
    }, 500);
  }

  /**
   * Load existing files from attachment IDs
   * This method demonstrates how to populate the readonly component
   * with files that were previously uploaded
   */
  private loadFiles(): void {
    // Note: The FileUploadComponent's loadExistingFiles() method
    // will be called automatically when we set the files via two-way binding
    // or we can call it directly if we have a ViewChild reference
    
    // For this example, we'll let the component handle loading
    // by using the readonly mode with attachment IDs
  }

  /**
   * Handle download started event
   * Emitted when a file download is initiated
   * 
   * @param file - The file being downloaded
   */
  onDownloadStarted(file: FileUploadItem): void {
    
    // Update statistics
    this.downloadStats.inProgress++;
    this.downloadStats.total++;
    
    // Here you would typically:
    // 1. Show a loading indicator
    // 2. Disable the download button temporarily
    // 3. Log the download event for analytics
    // 4. Update UI to show download in progress
    
    // The component automatically sets file.isDownloading = true
    // and shows a loading spinner on the download button
  }

  /**
   * Handle download complete event
   * Emitted when a file download completes successfully
   * 
   * @param file - The file that was downloaded
   */
  onDownloadComplete(file: FileUploadItem): void {
    console.log('Download complete:', file.name);
    
    // Update statistics
    this.downloadStats.successful++;
    this.downloadStats.inProgress--;
    
    // Here you would typically:
    // 1. Show a success notification
    // 2. Log the successful download for analytics
    // 3. Update UI to reflect completion
    // 4. Track download history
    
    // The component automatically:
    // - Sets file.isDownloading = false
    // - Triggers browser download of the file
    // - Removes the loading spinner
  }

  /**
   * Handle download error event
   * Emitted when a file download fails
   * 
   * @param event - Contains the file and error details
   */
  onDownloadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Download error:', event);
    
    // Update statistics
    this.downloadStats.failed++;
    this.downloadStats.inProgress--;
    
    // Extract error message from the error object
    const errorMessage = event.error?.error?.message || 
                        event.error?.message || 
                        'فشل تنزيل الملف. يرجى المحاولة مرة أخرى.';
    
    // Store error for display
    this.downloadErrors.push({
      fileName: event.file.name,
      message: errorMessage
    });
    
    // Auto-dismiss error after 10 seconds
    setTimeout(() => {
      this.dismissError(event.file.name);
    }, 10000);
    
    // Here you would typically:
    // 1. Show an error notification to the user
    // 2. Log the error for debugging
    // 3. Provide a retry option
    // 4. Check if the file still exists on the server
    // 5. Update UI to show error state
    
    // Common error scenarios:
    // - File not found on server (404)
    // - Network connection issues
    // - Authentication/authorization failures
    // - Server errors (500)
    // - File corruption or access issues
    
    console.error(`Failed to download ${event.file.name}: ${errorMessage}`);
  }

  /**
   * Dismiss a download error message
   * Removes the error from the display
   * 
   * @param fileName - The name of the file whose error should be dismissed
   */
  dismissError(fileName: string): void {
    this.downloadErrors = this.downloadErrors.filter(e => e.fileName !== fileName);
  }

  /**
   * Check if there are any active downloads
   * Useful for showing loading indicators or disabling actions
   * 
   * @returns True if any downloads are in progress
   */
  hasActiveDownloads(): boolean {
    return this.downloadStats.inProgress > 0;
  }

  /**
   * Get download success rate as a percentage
   * Useful for displaying download statistics
   * 
   * @returns Success rate percentage (0-100)
   */
  getDownloadSuccessRate(): number {
    if (this.downloadStats.total === 0) {
      return 0;
    }
    return Math.round((this.downloadStats.successful / this.downloadStats.total) * 100);
  }

  /**
   * Reset download statistics
   * Useful when clearing the view or starting a new session
   */
  resetStats(): void {
    this.downloadStats = {
      total: 0,
      successful: 0,
      failed: 0,
      inProgress: 0
    };
    this.downloadErrors = [];
  }
}
