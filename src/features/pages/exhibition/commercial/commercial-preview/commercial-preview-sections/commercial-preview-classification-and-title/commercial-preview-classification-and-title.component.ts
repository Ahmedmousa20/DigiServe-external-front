import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-commercial-preview-classification-and-title',
  imports: [
    TranslatePipe,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    TableModule,
    DatePipe,
    CommonModule
  ],
  templateUrl: './commercial-preview-classification-and-title.component.html',
  styleUrl: './commercial-preview-classification-and-title.component.scss',
})
export class CommercialPreviewClassificationAndTitleComponent {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  languageService = inject(LanguageService);
  mediaCoverageAr = '';
  mediaCoverageEn = '';

  ngOnInit() {
    this.setLookupsStrings();
  }
  onEditClick() {
    this.edit.emit();
  }

  //listen to data changes in parent to apply it
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.data = changes['data'].currentValue;
    }
  }

  isEnglish(): boolean {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH;
  }

  setLookupsStrings() {
    this.mediaCoverageAr = (this.data?.commercialMediaCoverageLevels ?? [])
      .map((x: any) => x?.mediaCoverageLevel?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.mediaCoverageEn = (this.data?.commercialMediaCoverageLevels ?? [])
      .map((x: any) => x?.mediaCoverageLevel?.lookupEn)
      .filter(Boolean)
      .join(' + ');
  }

  get mediaCoverageText(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.mediaCoverageAr
        : this.mediaCoverageEn) || '-'
    );
  }

  cityName(item: any): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? item?.city?.lookupAr
        : item?.city?.lookupEn) || '-'
    );
  }

  countryName(item: any): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? item?.country?.lookupAr
        : item?.country?.lookupEn) || '-'
    );
  }

  getName(lookup: any): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? lookup?.nameAr
        : lookup?.nameEn) || '-'
    );
  }

  get classificationGroupName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.classificationGroup?.nameAr
        : this.data?.classificationGroup?.name) || '-'
    );
  }
}
