import { LanguageService } from '@/services/shared/language.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-modification-location',
  imports: [TranslatePipe, AttachmentOneFilePreviewComponent, TableModule, CommonModule],
  templateUrl: './modification-location.component.html',
  styleUrl: './modification-location.component.scss',
})
export class ModificationLocationComponent {
  @Input() data: any | null = null;
  languageService = inject(LanguageService);

  // requests saved before temporary locations existed come without the flag, they are permanent
  get isTemporaryLocation(): boolean {
    return this.placeValue('isLocationCategoryPermenant') === false;
  }
  placeValue(key: string) {
    const value =
      this.data?.summitPlace?.[key] ??
      this.data?.summitModificationPlace?.[key] ??
      this.data?.[key];
    if (value !== null && value !== undefined) return value;

    const originalPlace = this.data?.summitDetails?.summitPlace ?? this.data?.summitDetails;
    const categoryId =
      this.data?.summitPlace?.fkLocationCategoryId ??
      this.data?.summitModificationPlace?.fkLocationCategoryId ??
      this.data?.fkLocationCategoryId ??
      this.data?.locationCategory?.id;
    const originalCategoryId =
      originalPlace?.fkLocationCategoryId ?? originalPlace?.locationCategory?.id;

    // Inherit omitted fields only while the request still uses the original category.
    if (categoryId != null && originalCategoryId != null && categoryId !== originalCategoryId) {
      return undefined;
    }
    return originalPlace?.[key];
  }

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.languageService.getArAndEnProperty(item, baseProperty);
  }
  getPropretyArAndEnDynamic(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }
}
