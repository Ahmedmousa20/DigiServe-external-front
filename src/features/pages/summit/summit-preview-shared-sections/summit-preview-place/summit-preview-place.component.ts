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
  selector: 'app-summit-preview-place',
  imports: [
    TranslatePipe,
    AccordionModule,
    TableModule,
    FileUploadComponent,
    CommonModule,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './summit-preview-place.component.html',
  styleUrl: './summit-preview-place.component.scss',
})
export class SummitPreviewPlaceComponent {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  languageService = inject(LanguageService);
  businessPlanFiles: FileUploadItem[] = [];
  bokkEventLocationFiles: FileUploadItem[] = [];
  generalEventPlanFiles: FileUploadItem[] = [];
  onClick() {
    this.edit.emit();
  }

  // requests saved before temporary locations existed come without the flag, they are permanent
  get isTemporaryLocation(): boolean {
    return this.data?.isLocationCategoryPermenant === false;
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
