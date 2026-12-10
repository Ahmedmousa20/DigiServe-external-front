import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Informative } from '@shared/models/features/exhibition/informative/informative';

import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { ToastService } from '@core/services/shared/toast.service';
import { FileUploadConfig } from '@core/constants/file-upload.url';
import { TranslateModule } from '@ngx-translate/core';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';


type FileUploadModel = {
  name: string;
  mimeType: string;
  stream: string;
};

@Component({
  selector: 'app-edit-location-modal',
  imports: [ReactiveFormsModule, TextareaModule, InputText, TranslateModule],
  templateUrl: './edit-location-modal.component.html',
  styleUrl: './edit-location-modal.component.scss',
})
export class EditLocationModalComponent {
  private dialogRef = inject(MatDialogRef<EditLocationModalComponent>);
  private data = inject(MAT_DIALOG_DATA) as InformativePreview;
  private fb = inject(FormBuilder);

  languageService = inject(LanguageService);
  globalFileUploadService = inject(GlobalFileUploadService);

  workplanFileName = '';
  ownershipFileName = '';
  municipalFileName = '';
  layoutFileName = '';

  StoredId: any;
  toastr = inject(ToastService);

  form = this.fb.group({
    region: [this.data?.region ?? '', [Validators.required]],
    city: [this.data?.city ?? '', [Validators.required]],
    neighborhood: [this.data?.neighborhood ?? '', [Validators.required]],
    street: [this.data?.street ?? '', [Validators.required]],
    locationDescription: [this.data?.locationDescription ?? ''],
    locationLink: [this.data?.locationLink ?? '', [Validators.required]],

    // 4 doc ids (Required لو لازم)
    workplanDocId: [this.data?.workplanDocId ?? null, [Validators.required]],
    productOwnershipDocId: [this.data?.productOwnershipDocId ?? null, [Validators.required]],
    municipalLicenseDocId: [this.data?.municipalLicenseDocId ?? null, [Validators.required]],
    eventLayoutDocId: [this.data?.eventLayoutDocId ?? null, [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close({
      data: { ...this.data, ...this.form.value },
    });
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  UploadImageBase(
    event: any,
    formControlName: string,
    fileNumber: 1 | 2 = 1,
    validateType?: 'image' | 'video' | 'doc' | 'image+pdf'
  ) {
    const file: File = event.target.files?.[0];
    if (!file) return;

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
        this.resetFileUploader(event);
        return;
      }
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];

      // 2) validate by size (from base64)
      const sizeInMB = (base64String.length * (3 / 4)) / (1024 * 1024);
      if (sizeInMB > FileUploadConfig.MAX_FILE_SIZE) {
        const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        this.toastr.show(
          'error',
          isEn ? 'File too large' : 'حجم الملف أكبر من المسموح',
          isEn ? 'Upload failed' : 'فشل الرفع'
        );
        this.resetFileUploader(event);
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
            const fileId = res?.FileID ?? res?.fileId ?? res?.id;
            this.StoredId = fileId;

            this.form.get(formControlName)?.setValue(fileId);
            this.form.get(formControlName)?.markAsDirty();
            this.form.get(formControlName)?.markAsTouched();

            // set file name per control
            this.setFileNameByControl(formControlName, file.name);

            const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
            this.toastr.show(
              'success',
              isEn ? 'File Uploaded successfully' : 'تم رفع الملف بنجاح',
              isEn ? 'Upload complete' : 'اكتمل الرفع'
            );
          },
          error: () => {
            const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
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
    this.resetFileUploader(event);
  }

  private setFileNameByControl(controlName: string, fileName: string) {
    if (controlName === 'workplanDocId') this.workplanFileName = fileName;
    if (controlName === 'productOwnershipDocId') this.ownershipFileName = fileName;
    if (controlName === 'municipalLicenseDocId') this.municipalFileName = fileName;
    if (controlName === 'eventLayoutDocId') this.layoutFileName = fileName;
  }

  private resetFileUploader(event: any) {
    if (event?.target) event.target.value = '';
  }

  private showUploadFileErrorAlert(validateType: string) {
    const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    this.toastr.show(
      'error',
      isEn
        ? `Invalid file type. Only ${validateType} allowed`
        : `نوع الملف غير مسموح. المسموح ${validateType}`,
      isEn ? 'Upload failed' : 'فشل الرفع'
    );
  }
}
