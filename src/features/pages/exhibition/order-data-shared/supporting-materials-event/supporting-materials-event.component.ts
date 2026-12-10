import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { FileUploadService } from '@shared/file-upload';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';

@Component({
  selector: 'app-supporting-materials-event',
  imports: [CommonModule, TableModule , TranslateModule],
  templateUrl: './supporting-materials-event.component.html',
  styleUrl: './supporting-materials-event.component.scss',
})
export class SupportingMaterialsEventComponent {
  @Input() serviceAttachments!: ServiceAttachment[];
  private fileUploadService = inject(FileUploadService);
  downloadingIds = new Set<string>();

  viewFile(attachment: ServiceAttachment): void {
    this.fileUploadService.PreviewFileInPopup(attachment.attachmentUrl);
  }

  downloadFile(attachment: ServiceAttachment): void {
    this.downloadingIds.add(attachment.attachmentUrl);

    this.fileUploadService.downloadSingle(attachment.attachmentUrl).subscribe({
      next: (response) => {
        this.fileUploadService.downloadBase64File(
          response.fileBytes,
          response.fileName,
          response.contentType
        );

        this.downloadingIds.delete(attachment.attachmentUrl);
      },
      error: (error) => {
        console.error('Download failed', error);
        this.downloadingIds.delete(attachment.attachmentUrl);
      },
    });
  }
}
