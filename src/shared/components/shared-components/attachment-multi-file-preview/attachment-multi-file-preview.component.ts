import { Component, inject, Input, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TableEmptyStateComponent } from '@shared/empty-state/table-empty-state/table-empty-state.component';
import { FileUploadService } from '@shared/file-upload';
import { ServiceAttachment } from '@shared/models/features/internship/internship/service-attachment';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-attachment-multi-file-preview',
  standalone: true,
  imports: [TableModule, TranslateModule, ReactiveFormsModule, TableEmptyStateComponent],
  templateUrl: './attachment-multi-file-preview.component.html',
  styleUrl: './attachment-multi-file-preview.component.scss',
})
export class AttachmentMultiFilePreviewComponent {
  @Input() attachments!: ServiceAttachment | any;
  private fileUploadService = inject(FileUploadService);
  attachmentsList: any[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['attachments']) return;

    const rawList = Array.isArray(this.attachments)
      ? this.attachments
      : (this.attachments?.attachments ?? []);

    this.attachmentsList = rawList.flatMap((x: any) => {
      // Shape 1: { urls: string[] }
      if (Array.isArray(x?.urls)) {
        return x.urls.map((u: string) => ({
          url: u,
          name: this.getFileName(u),
        }));
      }

      // Shape 2: { attachmentUrl: string }
      if (x?.attachmentUrl) {
        return [
          {
            url: x.attachmentUrl,
            name: this.getFileName(x.attachmentUrl),
          },
        ];
      }

      return [];
    });
  }

  private getFileName(url: string): string {
    return decodeURIComponent(url.split('/').pop() || 'file');
  }
  viewFile(file: any) {
    this.fileUploadService.PreviewFileInPopup(file.url);
    // window.open(file.url, '_blank');
  }

  downloadFile(file: any) {
    this.downloadSingle(file.url);
    // const a = document.createElement('a');
    // a.href = file.url;
    // a.download = file.name || 'file';
    // a.click();
  }

  downloadSingle(attachmentId: string) {
    this.fileUploadService.downloadSingle(attachmentId).subscribe({
      next: (response) => {
        this.fileUploadService.downloadBase64File(
          response.fileBytes,
          response.fileName,
          response.contentType
        );
      },
      error: (error) => {
        console.error('Download failed', error);
      },
    });
  }
}
