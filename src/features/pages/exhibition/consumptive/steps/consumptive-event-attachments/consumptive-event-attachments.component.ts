import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { FileUploadItem, ValidationError } from '@shared/file-upload/models/file-upload.models';
import { ServiceAttachment } from '@shared/models/features/workshop/forms/service-attachment';

@Component({
  selector: 'app-consumptive-event-attachments',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, FileUploadComponent],
  templateUrl: './consumptive-event-attachments.component.html',
  styleUrl: './consumptive-event-attachments.component.scss',
})
export class ConsumptiveEventAttachmentsComponent implements OnInit , FormWizardStepComponent {
  form!: FormGroup;
   stepper!: StepperApi;

   uploadedFiles: FileUploadItem[] = [];
    // model: ServiceAttachment = new ServiceAttachment();

    constructor(private translate: TranslateService) {}

    ngOnInit(): void {
      
      // Form control 'urls' is automatically bound via formControlName
      // The file-upload component implements ControlValueAccessor
    }

    onShown(): void {
      // Focus on the upload zone when step is shown
      setTimeout(() => {
        const uploadZone = document.querySelector('.upload-zone') as HTMLElement;
        uploadZone?.focus();
      }, 100);
    }


    get isLocationCategoryPermenant(): boolean {
      const locationStepValue = this.stepper?.valueOf<any>('consumptive-event-location');
      return !!locationStepValue?.isLocationCategoryPermenant;
    }

    onFilesSelected(files: File[]): void {

      // TODO: Upload files to server here and get attachment IDs/URLs
      // The file-upload component will automatically update the form control
      // Example:
      // files.forEach(file => {
      //   this.uploadService.upload(file).subscribe(response => {
      //     const fileItem = this.uploadedFiles.find(f => f.file === file);
      //     if (fileItem) {
      //       fileItem.attachmentId = response.id;
      //     }
      //   });
      // });
    }

    onFileRemoved(file: FileUploadItem): void {

      // TODO: Delete file from server if it was uploaded
      // The file-upload component will automatically update the form control
      // if (file.attachmentId) {
      //   this.uploadService.delete(file.attachmentId).subscribe();
      // }
    }

    onValidationError(error: ValidationError): void {
      // Error is already displayed by the file-upload component
    }

    async beforeNext(): Promise<boolean> {
      // Mark the form control as touched to trigger validation display
      this.form.get('urls')?.markAsTouched();

      // Check if form is valid
      if (this.form.invalid) {
        console.warn('Attachments form is invalid:', this.form.errors);
        return false;
      }

      // Ensure all files have been uploaded and have attachment IDs
      const filesWithoutIds = this.uploadedFiles.filter((f) => !f.attachmentId);
      if (filesWithoutIds.length > 0) {
        // TODO: Wait for uploads to complete or show error
        // For now, we'll allow proceeding with file names
      }


      return true;
    }


 }
