import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule, DatePipe, NgIf } from '@angular/common';
import { Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FileUploadService, FileUploadComponent, FileUploadItem } from '@shared/file-upload';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { AttachmentOneFilePreviewComponent } from "@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component";

@Component({
  selector: 'app-event-manager-preview',
  imports: [TranslateModule, AccordionModule, TableModule, AttachmentOneFilePreviewComponent, CommonModule],
  templateUrl: './event-manager.component.html',
  styleUrl: './event-manager.component.scss',
})
export class EventManagerInformativePreviewComponent implements OnInit {
  @Input() data: any | null = null;
  languageService = inject(LanguageService);
  fileUploadService = inject(FileUploadService);

  authorizationLetterAttachmentDocId: any;
  @ViewChild('Uploader') uploader!: FileUploadComponent;
  files: FileUploadItem[] = [];
  ngOnInit(): void {
    this.authorizationLetterAttachmentDocId = this.data.authorizationLetterAttachmentDocId;
  }

  downloadSingle() {
    this.fileUploadService.downloadSingle(this.authorizationLetterAttachmentDocId).subscribe({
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

  get managerName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.eventManager?.fullNameAr
        : this.data?.eventManager?.fullNameEn) || '-'
    );
  }
  getLookupName(lookup: any): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? lookup?.lookupAr
        : lookup?.lookupEn) || '-'
    );

    //  return this.languageService.getLocalizedArAndEn(lookup?.lookupAr, 'lookup');
  }

  get getGenderName() {
    return this.languageService.getArAndEnProperty(this.data?.eventManager?.gander, 'name');
  }
}
