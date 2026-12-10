import { Component, inject, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { FileUploadComponent, FileUploadService } from '@shared/file-upload';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
import { TableModule } from 'primeng/table';
import { TableEmptyStateComponent } from '@shared/empty-state/table-empty-state/table-empty-state.component';

@Component({
  selector: 'app-support-attatchment-accordion',
  standalone: true,
  imports: [TableModule, FileUploadComponent, TranslateModule, ReactiveFormsModule, TableEmptyStateComponent],
  templateUrl: './support-attatchment-accordion.component.html',
  styleUrl: './support-attatchment-accordion.component.scss',
})
export class SupportAttatchmentAccordionComponent implements OnChanges {
  @Input() attachments!: ServiceAttachment | any;
  private fileUploadService = inject(FileUploadService);
  attachmentsList: any[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['attachments']) return;

    const rawList = Array.isArray(this.attachments)
      ? this.attachments
      : (this.attachments?.attachments ?? []);

    this.attachmentsList = rawList.flatMap((x: any) =>
      (x?.urls ?? []).map((url: string) => ({
        url,
        name: this.getFileName(url),
      }))
    );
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
