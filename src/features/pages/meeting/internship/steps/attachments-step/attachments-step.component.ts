import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { FileUploadItem, ValidationError } from '@shared/file-upload';
import { ServiceAttachment } from '@shared/models/features/internship/forms';
import { RequestActionLogsComponent } from "@features/pages/RequestActionLogs/request-action-logs/request-action-logs.component";
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-attachments-step',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, FileUploadComponent, RequestActionLogsComponent],
  templateUrl: './attachments-step.component.html',
  styleUrl: './attachments-step.component.scss',
})
export class AttachmentsStepComponent implements FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  uploadedFiles: FileUploadItem[] = [];
  model: ServiceAttachment = new ServiceAttachment();
  isPendingCompletionOfRequirements: boolean = false;
  constructor(private route: ActivatedRoute,private translate: TranslateService) {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isPendingCompletionOfRequirements = path.includes('edit');
  }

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

}
