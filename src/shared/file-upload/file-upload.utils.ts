/**
 * File Upload Utility Functions
 * 
 * This file contains helper functions for file upload operations.
 */

/**
 * Formats a file size in bytes to a human-readable string
 * 
 * @param bytes - The file size in bytes
 * @returns Formatted string (e.g., "2.5 MB", "1.2 KB")
 * 
 * @example
 * formatFileSize(1024) // Returns "1 KB"
 * formatFileSize(2621440) // Returns "2.5 MB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validates if a file type is in the list of accepted types
 * 
 * @param file - The File object to validate
 * @param acceptedTypes - Array of accepted file extensions (e.g., ['.pdf', '.jpg']) or MIME types
 * @returns true if the file type is valid, false otherwise
 * 
 * @example
 * isValidFileType(file, ['.pdf', '.jpg']) // Returns true if file is PDF or JPG
 * isValidFileType(file, ['image/*']) // Returns true if file is any image type
 */
export function isValidFileType(file: File, acceptedTypes: string[]): boolean {
  const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
  
  return acceptedTypes.some(type => {
    // Check if it's an exact extension match
    if (type.toLowerCase() === fileExtension) {
      return true;
    }
    
    // Check if it's a MIME type pattern (e.g., "image/*")
    if (type.includes('/')) {
      const pattern = type.replace('*', '.*');
      return file.type.match(pattern) !== null;
    }
    
    return false;
  });
}

/**
 * Generates a UUID v4 string
 * 
 * @returns A unique identifier string in UUID format
 * 
 * @example
 * generateUUID() // Returns "a1b2c3d4-e5f6-4789-a012-b3c4d5e6f7a8"
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
