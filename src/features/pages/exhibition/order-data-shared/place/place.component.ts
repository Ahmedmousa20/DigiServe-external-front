import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { STATUS_ENUM } from '@core/enums/status-enum';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem } from '@shared/file-upload';
import { AttachmentOneFilePreviewComponent } from "@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component";

@Component({
  selector: 'app-place',
  imports: [
    TranslateModule,
    AccordionModule,
    TableModule,
    FileUploadComponent,
    CommonModule,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './place.component.html',
  styleUrl: './place.component.scss',
})
export class PlaceComponent {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  languageService = inject(LanguageService);

  onClick() {
    this.edit.emit();
  }

  get locationCategoryName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.locationCategory?.nameAr
        : this.data?.locationCategory?.name) || '-'
    );
  }

  get cityName(): string {
    return this.data.city
      ? this.data.city
      : (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
          ? this.data?.cityNameAr
          : this.data?.cityNameEn) || '-';
  }

  get regionName(): string {
    return this.data.region
      ? this.data.region
      : (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
          ? this.data?.regionNameAr
          : this.data?.regionNameEn) || '-';
  }

  canMakeDecision(): boolean {
    return this.data?.fkStatusId != STATUS_ENUM.PENDING_REQUEST_SELECTION;
  }

  getPropretyArAndEnDynamic(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }
}
