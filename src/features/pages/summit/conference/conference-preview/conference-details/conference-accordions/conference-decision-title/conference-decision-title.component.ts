import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { DatePipe, CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { TranslatePipe } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';

@Component({
  selector: 'app-conference-decision-title',
  imports: [
    TranslatePipe,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    TableModule,
    DatePipe,
    CommonModule,
  ],
  templateUrl: './conference-decision-title.component.html',
  styleUrl: './conference-decision-title.component.scss',
})
export class ConferenceDecisionTitleComponent {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  languageService = inject(LanguageService);
  mediaCoverageAr = '';
  mediaCoverageEn = '';
  isConferenceService = false;
  ngOnInit() {
    this.setLookupsStrings();
    this.isConferenceService = this.data?.fkServiceId === SERVICES_ENUM.CONFERENCE;
    console.log(this.data?.fkServiceId);
    console.log(this.data?.fkServiceId);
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
    this.mediaCoverageAr = (this.data?.summitMediaCoverageLevels ?? [])
      .map((x: any) => x?.mediaCoverageLevel?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.mediaCoverageEn = (this.data?.summitMediaCoverageLevels ?? [])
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
