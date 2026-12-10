import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

//#region Constants

const FILE_SIZE_LIMITS = {
  DEFAULT_MAX_SIZE: 2 * 1024 * 1024, // 2MB in bytes
  IMAGE_MAX_SIZE: 5 * 1024 * 1024,   // 5MB for images
  DOCUMENT_MAX_SIZE: 10 * 1024 * 1024, // 10MB for documents
} as const;

const ALLOWED_FILE_TYPES = {
  IMAGES: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
  DOCUMENTS: ['.pdf', '.doc', '.docx', '.txt'],
  COMMON: ['.jpg', '.jpeg', '.png', '.pdf'],
} as const;

//#endregion

//#region File Validators

/**
 * Validates file size doesn't exceed the maximum limit
 */
export function fileSizeValidator(maxSizeBytes: number = FILE_SIZE_LIMITS.DEFAULT_MAX_SIZE): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const file = control.value as File | null;
    
    if (!file) return null;

    return file.size > maxSizeBytes 
      ? { 
          fileSize: { 
            maxSize: maxSizeBytes, 
            actualSize: file.size,
            maxSizeMB: Math.round(maxSizeBytes / (1024 * 1024) * 100) / 100,
            actualSizeMB: Math.round(file.size / (1024 * 1024) * 100) / 100
          } 
        } 
      : null;
  };
}

/**
 * Validates file type is in the allowed list
 */
export function fileTypeValidator(allowedTypes: readonly string[]): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const file = control.value as File | null;
    
    if (!file) return null;

    const fileName = file.name.toLowerCase();
    const isAllowed = allowedTypes.some(type => fileName.endsWith(type.toLowerCase()));

    return !isAllowed 
      ? { 
          fileType: { 
            allowedTypes, 
            actualType: fileName.split('.').pop() || 'unknown',
            fileName: file.name
          } 
        } 
      : null;
  };
}

/**
 * Validates file is required when condition is met
 */
export function fileRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const file = control.value as File | null;
    
    return !file ? { fileRequired: true } : null;
  };
}

/**
 * Validates multiple files don't exceed total size limit
 */
export function totalFileSizeValidator(maxTotalSizeBytes: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const files = control.value as File[] | null;
    
    if (!files || !Array.isArray(files)) return null;

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);

    return totalSize > maxTotalSizeBytes 
      ? { 
          totalFileSize: { 
            maxSize: maxTotalSizeBytes, 
            actualSize: totalSize,
            maxSizeMB: Math.round(maxTotalSizeBytes / (1024 * 1024) * 100) / 100,
            actualSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100,
            fileCount: files.length
          } 
        } 
      : null;
  };
}

/**
 * Validates at least one file is uploaded from a group of file controls
 */
export function atLeastOneFileValidator(fileControlNames: string[]): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const hasAtLeastOneFile = fileControlNames.some(controlName => {
      const control = group.get(controlName);
      const file = control?.value as File | null;
      return file !== null && file !== undefined;
    });

    return !hasAtLeastOneFile 
      ? { atLeastOneFile: { requiredControls: fileControlNames } } 
      : null;
  };
}

//#endregion

//#region Preset Validators

/**
 * Common file validator for images (JPG, PNG) with 2MB limit
 */
export function imageFileValidator(): ValidatorFn[] {
  return [
    fileTypeValidator(ALLOWED_FILE_TYPES.IMAGES),
    fileSizeValidator(FILE_SIZE_LIMITS.IMAGE_MAX_SIZE)
  ];
}

/**
 * Common file validator for documents (PDF, DOC) with 10MB limit
 */
export function documentFileValidator(): ValidatorFn[] {
  return [
    fileTypeValidator(ALLOWED_FILE_TYPES.DOCUMENTS),
    fileSizeValidator(FILE_SIZE_LIMITS.DOCUMENT_MAX_SIZE)
  ];
}

/**
 * Common file validator for workshop attachments (JPG, PNG, PDF) with 2MB limit
 */
export function workshopAttachmentValidator(): ValidatorFn[] {
  return [
    fileTypeValidator(ALLOWED_FILE_TYPES.COMMON),
    fileSizeValidator(FILE_SIZE_LIMITS.DEFAULT_MAX_SIZE)
  ];
}

//#endregion

//#region Export Constants

export const FILE_UPLOAD_VALIDATORS = {
  fileSize: fileSizeValidator,
  fileType: fileTypeValidator,
  fileRequired: fileRequiredValidator,
  totalFileSize: totalFileSizeValidator,
  atLeastOneFile: atLeastOneFileValidator,
  
  // Preset validators
  image: imageFileValidator,
  document: documentFileValidator,
  workshopAttachment: workshopAttachmentValidator,
} as const;

export { FILE_SIZE_LIMITS, ALLOWED_FILE_TYPES };

//#endregion