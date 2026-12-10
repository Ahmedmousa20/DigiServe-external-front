import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { LanguageService } from '@/services/shared/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { AccordionModule } from 'primeng/accordion';
import { FileUploadComponent, FileUploadItem } from '@shared/file-upload';
import { AttachmentOneFilePreviewComponent } from "@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component";

@Component({
  selector: 'app-commercial-preview-place',
  imports: [
    TranslatePipe,
    AccordionModule,
    TableModule,
    FileUploadComponent,
    CommonModule,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './commercial-preview-place.component.html',
  styleUrl: './commercial-preview-place.component.scss',
})
export class CommercialPreviewPlaceComponent {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  languageService = inject(LanguageService);

  @ViewChild('businessPlanUploader') businessPlanUploader!: FileUploadComponent;
  @ViewChild('bokkEventLocationUploader') bokkEventLocationUploader!: FileUploadComponent;
  @ViewChild('generalEventPlanUploader') generalEventPlanUploader!: FileUploadComponent;

  businessPlanFiles: FileUploadItem[] = [];
  bokkEventLocationFiles: FileUploadItem[] = [];
  generalEventPlanFiles: FileUploadItem[] = [];
  ngAfterViewInit() {
    if (this.data?.workplanDocId) {
      this.businessPlanUploader?.loadExistingFiles([this.data?.workplanDocId]);
    }

    if (this.data?.generalEventPlanDocId) {
      this.generalEventPlanUploader?.loadExistingFiles([this.data.generalEventPlanDocId]);
    }

    if (this.data?.bokkEventLocationDocId) {
      this.bokkEventLocationUploader?.loadExistingFiles([this.data.bokkEventLocationDocId]);
    }
  }
  onClick() {
    this.edit.emit();
  }
  isCurrentLanguageArabic(){
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
  }
  get locationCategoryName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.locationCategory?.nameAr
        : this.data?.locationCategory?.name) || '-'
    );
  }

  get cityName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.cityNameAr
        : this.data?.cityNameEn) || '-'
    );
  }

  get regionName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.regionNameAr
        : this.data?.regionNameEn) || '-'
    );
  }
  getPropretyArAndEnDynamic(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }
}
