import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FileUploadComponent, FileUploadItem, ValidationError } from '@shared/file-upload';
import { ActivatedRoute } from '@angular/router';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';

@Component({
  selector: 'app-meeting-attatchment-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, FileUploadComponent],
  templateUrl: './meeting-attatchment-step-component.html',
  styleUrl: './attatchment.component.scss',
})
export class MeetingAttatchmentStepComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  uploadedFiles: FileUploadItem[] = [];
  private activatedRoute = inject(ActivatedRoute);
  private systemSettingHelperService = inject(SystemSettingHelperService);
  // model: ServiceAttachment = new ServiceAttachment();


  ngOnInit(): void {

    this.getTranslationKeyDefinitionToService();
  }

    //#region get information of labels according to service
  private EVENT_LABELS_DEFINITIOIN_RULES: Record<string, string> = {
    internship: 'INTERNSHIP.ATTACHMENTS.REQUIREMENTS',
    workshop: 'WORKSHOP.ATTACHMENTS.REQUIREMENTS',
    gathering: 'GATHERING.ATTACHMENTS.REQUIREMENTS',
    lecture: 'LECTURE.ATTACHMENTS.REQUIREMENTS',

  };
   getTranslationKeyDefinitionToService() {
    const eventType = this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
    return this.EVENT_LABELS_DEFINITIOIN_RULES[eventType] || 'DEFAULT.TITLE';
  }
  //#endregion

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
