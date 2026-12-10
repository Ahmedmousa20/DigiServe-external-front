# File Upload Service

## Overview
A simple HTTP service for handling file upload, download, and deletion operations with the backend API.

## Location
`src/shared/file-upload/services/file-upload.service.ts`

## Features
- Upload single or multiple files
- Real-time upload progress tracking
- Download files from server
- Delete files from server
- Base64 encoding/decoding
- Browser download trigger

## API Integration

### Backend Endpoints

#### Upload
```bash
POST /api/fileupload/UploadMulti
Content-Type: application/json

[
  {
    "name": "document.pdf",
    "mimeType": "application/pdf",
    "stream": "base64EncodedContent..."
  }
]
```

#### Download
```bash
POST /api/fileupload/DownloadMultiple
Content-Type: application/json

["attachment-id-1", "attachment-id-2"]
```

#### Delete
```bash
GET /api/fileupload/Remove?AttachmentsId=123
```

## Usage Examples

## Import

```typescript
import { FileUploadService } from '@shared/file-upload';
```

All service interfaces are also available from the same import:
```typescript
import { 
  FileUploadService,
  FileUploadRequest,
  FileUploadResponse,
  FileDownloadResponse 
} from '@shared/file-upload';
```

## Usage Examples

### Upload Single File

```typescript

constructor(private fileUploadService: FileUploadService) {}

uploadFile(file: File): void {
  this.fileUploadService.uploadSingle(file).subscribe({
    next: (event) => {
      if (event.type === 'progress') {
        console.log('Progress:', event.progress + '%');
      } else if (event.type === 'response') {
        console.log('Upload complete:', event.data);
        const attachmentId = event.data.id;
        const fileUrl = event.data.url;
      }
    },
    error: (error) => {
      console.error('Upload failed:', error);
    }
  });
}
```

### Upload Multiple Files

```typescript
uploadMultipleFiles(files: File[]): void {
  this.fileUploadService.uploadMultiple(files).subscribe({
    next: (event) => {
      if (event.type === 'progress') {
      } else if (event.type === 'response') {
        event.data.forEach(file => {
        });
      }
    },
    error: (error) => {
    }
  });
}
```

### Download File

```typescript
downloadFile(attachmentId: string): void {
  this.fileUploadService.downloadSingle(attachmentId).subscribe({
    next: (file) => {
      // Trigger browser download
      this.fileUploadService.downloadBase64File(
        file.stream,
        file.name,
        file.mimeType
      );
    },
    error: (error) => {
      console.error('Download failed:', error);
    }
  });
}
```

### Download Multiple Files

```typescript
downloadMultipleFiles(attachmentIds: string[]): void {
  this.fileUploadService.downloadMultiple(attachmentIds).subscribe({
    next: (files) => {
      files.forEach(file => {
        this.fileUploadService.downloadBase64File(
          file.stream,
          file.name,
          file.mimeType
        );
      });
    },
    error: (error) => {
      console.error('Download failed:', error);
    }
  });
}
```

### Delete File

```typescript
deleteFile(attachmentId: string): void {
  this.fileUploadService.remove(attachmentId).subscribe({
    next: () => {
      console.log('File deleted successfully');
    },
    error: (error) => {
      console.error('Delete failed:', error);
    }
  });
}
```

## Type Definitions

### FileUploadRequest
```typescript
interface FileUploadRequest {
  name: string;        // File name
  mimeType: string;    // MIME type (e.g., "application/pdf")
  stream: string;      // Base64 encoded file content
}
```

### FileUploadResponse
```typescript
interface FileUploadResponse {
  id: string;          // Server attachment ID
  url: string;         // File URL
  fileName: string;    // Original file name
}
```

### FileDownloadResponse
```typescript
interface FileDownloadResponse {
  name: string;        // File name
  mimeType: string;    // MIME type
  stream: string;      // Base64 encoded file content
}
```

## Helper Methods

### Convert File to Base64
```typescript
// Internal method - automatically used by upload methods
private fileToBase64(file: File): Promise<string>
```

### Convert Base64 to Blob
```typescript
base64ToBlob(base64: string, mimeType: string): Blob
```

### Trigger Browser Download
```typescript
downloadBase64File(base64: string, fileName: string, mimeType: string): void
```

## Notes

- All requests include `withCredentials: true` for authentication
- Files are automatically converted to Base64 before upload
- Progress tracking is available for uploads
- Download method triggers browser download automatically
- Service is provided at root level (singleton)

## Integration with File Upload Component

The service is designed to work seamlessly with the `FileUploadComponent`:

```typescript
@Component({...})
export class MyComponent {
  @ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;
  
  private fileUploadService = inject(FileUploadService);
  uploadedFiles: FileUploadItem[] = [];
  
  onFilesSelected(files: File[]): void {
    files.forEach((file) => {
      const fileItem = this.uploadedFiles.find(f => f.file === file);
      if (fileItem) {
        this.uploadToServer(file, fileItem.id);
      }
    });
  }
  
  private uploadToServer(file: File, fileId: string): void {
    this.fileUploadService.uploadSingle(file).subscribe({
      next: (event) => {
        if (event.type === 'progress' && event.progress !== undefined) {
          this.fileUploadComponent.updateFileStatus(
            fileId, 
            FileStatus.UPLOADING, 
            event.progress
          );
        } else if (event.type === 'response' && event.data) {
          this.fileUploadComponent.updateFileStatus(
            fileId, 
            FileStatus.SUCCESS, 
            100
          );
        }
      },
      error: (error) => {
        this.fileUploadComponent.updateFileStatus(
          fileId, 
          FileStatus.ERROR, 
          0, 
          'فشل تحميل الملف'
        );
      }
    });
  }
}
```
