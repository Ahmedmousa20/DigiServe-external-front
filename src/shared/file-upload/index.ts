//#region Public API Surface
/**
 * Barrel file for the file upload component.
 *
 * Re-exporting the public models/contracts, utilities, and the standalone component
 * keeps consumer imports tidy and future-proof:
 *
 *  import { FileUploadComponent, FileUploadItem, FileStatus, formatFileSize } from '@shared/file-upload';
 */

// Models & types
export * from './models/file-upload.models';

// Utility functions
export * from './file-upload.utils';

// Services
export { FileUploadService } from './services/file-upload.service';

// File upload component (standalone)
export { FileUploadComponent } from './file-upload.component';

//#endregion
