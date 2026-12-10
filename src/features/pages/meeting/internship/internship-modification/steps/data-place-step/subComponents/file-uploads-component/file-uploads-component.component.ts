import {
  Component,
  ElementRef,
  Input,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { ToastService } from '@core/services/shared/toast.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { FileUploadConfig } from '@core/constants/file-upload.url';
import { FileUploadModel } from '@shared/models/shared/file-upload.model';

@Component({
  selector: 'app-modification-file-uploads',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './file-uploads-component.component.html',
  styleUrls: ['./file-uploads-component.component.scss'],
})
export class FileUploadsComponent {
  @Input() form!: FormGroup;     // نفس this.form في الـ parent
  @Input() isPermanent = false;  // عشان نعرف نعرض أي ملفات

  // ====== injections ======
  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private toastr = inject(ToastService);
  private globalFileUploadService = inject(GlobalFileUploadService);

  // ====== file input refs ======
  @ViewChild('workplanUploader') workplanUploader!: ElementRef;
  @ViewChild('ownershipUploader') ownershipUploader!: ElementRef;
  @ViewChild('bookingUploader') bookingUploader!: ElementRef;
  @ViewChild('generalPlanUploader') generalPlanUploader!: ElementRef;
  @ViewChild('municipalUploader') municipalUploader!: ElementRef;
  @ViewChild('engineeringUploader') engineeringUploader!: ElementRef;

  // ====== state ======
  fileNames: Record<string, string | null> = {
    workplan: null,
    ownership: null,
    booking: null,
    generalPlan: null,
    municipal: null,
    engineeringPlan: null,
  };
  StoredId: string | null = null;

  // ====== upload logic ======
  UploadImageBase(
    event: any,
    formControlName: string,
    fileNumber: 1 | 2 = 1,
    validateType?: 'image' | 'video' | 'doc' | 'image+pdf',
    fileNameVar: keyof typeof this.fileNames = 'workplan',
    uploaderRef?: ElementRef
  ) {
    const file: File = event.target.files?.[0];
    if (!file) return;

    // 1) validate by type if requested
    if (validateType) {
      const allowedTypes: Record<string, string[]> = {
        image: ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'],
        video: ['video/mp4', 'video/avi', 'video/mkv', 'video/webm'],
        doc: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        'image+pdf': [
          'image/jpeg',
          'image/png',
          'image/jpg',
          'image/gif',
          'image/webp',
          'application/pdf',
        ],
      };

      if (!allowedTypes[validateType].includes(file.type)) {
        this.showUploadFileErrorAlert(validateType);
        if (uploaderRef) {
          this.resetFileUploader(uploaderRef);
        }
        return;
      }
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];

      // 2) validate by size
      const sizeInMB = (base64String.length * (3 / 4)) / (1024 * 1024);
      if (sizeInMB > FileUploadConfig.MAX_FILE_SIZE) {
        const isEn =
          this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        this.toastr.show(
          'error',
          isEn ? 'File too large' : 'حجم الملف أكبر من المسموح',
          isEn ? 'Upload failed' : 'فشل الرفع'
        );
        if (uploaderRef) {
          this.resetFileUploader(uploaderRef);
        }
        return;
      }

      const model: FileUploadModel = {
        name: file.name,
        mimeType: file.type,
        stream: base64String,
      };

      const upload$ = this.globalFileUploadService.uploadFile(model);
      if (upload$) {
        upload$.subscribe({
          next: (res: any) => {
            if (fileNumber === 1) {
              this.fileNames[fileNameVar] = file.name;
            }

            this.StoredId = res.FileID;
            this.form.get(formControlName)?.setValue(this.StoredId);

            const isEn =
              this.languageService.getCurrentLanguage() ===
              LANGUAGE_ENUM.ENGLISH;
            this.toastr.show(
              'success',
              isEn ? 'File Uploaded successfully' : 'تم رفع الملف بنجاح',
              isEn ? 'Upload complete' : 'اكتمل الرفع'
            );
          },
          error: () => {
            const isEn =
              this.languageService.getCurrentLanguage() ===
              LANGUAGE_ENUM.ENGLISH;
            this.toastr.show(
              'error',
              isEn ? 'File Upload Failed' : 'فشل رفع الملف',
              isEn ? 'Upload failed' : 'فشل الرفع'
            );
          },
        });
      }
    };

    reader.readAsDataURL(file);
    if (uploaderRef) {
      this.resetFileUploader(uploaderRef);
    }
  }

  deleteAttachedFile(fieldName: string, fileNameKey: keyof typeof this.fileNames, docId: string) {
    if (!docId) return;

    this.globalFileUploadService.removeFile(docId).subscribe({
      next: () => {
        this.form.get(fieldName)?.setValue('');
        this.form.patchValue({ [fieldName]: '' });
        this.form.get(fieldName)?.updateValueAndValidity();
        this.fileNames[fileNameKey] = '';

        const isEn =
          this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        if (isEn) {
          this.toastr.show(
            'success',
            'File deleted successfully',
            'The file has been deleted'
          );
        } else {
          this.toastr.show('success', 'تم حذف الملف بنجاح', 'تم حذف الملف');
        }
      },
      error: (err) => {
        const isEn =
          this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        if (isEn) {
          this.toastr.show(
            'error',
            'Failed to delete file',
            'Failed to delete file'
          );
        } else {
          this.toastr.show('error', 'فشل في المسح ', 'فشل في المسح ');
        }
      },
    });
  }

  private showUploadFileErrorAlert(fileType?: 'image' | 'video' | 'doc' | 'image+pdf') {
    if (fileType == 'image+pdf') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.DOC_IMAGE_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    } else if (fileType == 'image') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.IMAGE_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    } else if (fileType == 'video') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.VIDEO_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    } else if (fileType == 'doc') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.DOC_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    }
  }

  resetFileUploader(uploader: ElementRef): void {
    uploader.nativeElement.value = null;
  }
}
