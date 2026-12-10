/**
 * File Upload Models
 * 
 * This file contains all TypeScript interfaces and enums for the file upload component.
 */

/**
 * Represents the status of a file in the upload process
 */
export enum FileStatus {
  PENDING = 'pending',
  UPLOADING = 'uploading',
  SUCCESS = 'success',
  ERROR = 'error'
}

/**
 * Represents a file item in the upload queue
 */
export interface FileUploadItem {
  /** Unique identifier (UUID) */
  id: string;
  /** Native File object */
  file: File | null;
  /** File name */
  name: string;
  /** File size in bytes */
  size: number;
  /** Human-readable size (e.g., "2.5 MB") */
  sizeFormatted: string;
  /** MIME type */
  type: string;
  /** Current status */
  status: FileStatus;
  /** Upload progress (0-100) */
  progress: number;
  /** Error message if status is 'error' */
  error?: string;
  /** Timestamp when upload completed */
  uploadedAt?: Date;
  /** Server-generated attachment ID for existing files */
  attachmentId?: string;
  /** Track download state for this file */
  isDownloading?: boolean;
}

/**
 * Types of validation errors that can occur
 */
export enum ValidationErrorType {
  FILE_SIZE_EXCEEDED = 'file_size_exceeded',
  INVALID_FILE_TYPE = 'invalid_file_type',
  MAX_FILES_EXCEEDED = 'max_files_exceeded',
  /** Rejected by the host's `fileValidator`, e.g. wrong image dimensions */
  CUSTOM_VALIDATION = 'custom_validation'
}

/**
 * Represents a validation error
 */
export interface ValidationError {
  /** Type of validation error */
  type: ValidationErrorType;
  /** Error message to display */
  message: string;
  /** Optional file name that caused the error */
  fileName?: string;
}

/**
 * File Upload Request Model
 * Used when sending files to the server
 */
export interface FileUploadRequest {
  /** File name */
  name: string;
  /** MIME type (e.g., "application/pdf") */
  mimeType: string;
  /** Base64 encoded file content */
  stream: string;
}

/**
 * File Upload Response Model
 * Received from server after successful upload
 */
export interface FileUploadResponse {
  /** Server-generated attachment ID */
  id: string;
  /** File URL on server */
  url: string;
  /** Original file name */
  fileName: string;
}

/**
 * File Download Response Model
 * Received from server when downloading files
 */
export interface FileDownloadResponse {
  /** File name */
  fileName: string;
  /** MIME type */
  contentType: string;
  /** Base64 encoded file content */
  fileBytes: string;
}

/**
 * Upload Progress Event
 * Used for tracking upload progress
 */
export interface UploadProgressEvent {
  /** Progress percentage (0-100) */
  progress: number;
  /** Bytes loaded */
  loaded: number;
  /** Total bytes */
  total: number;
}
