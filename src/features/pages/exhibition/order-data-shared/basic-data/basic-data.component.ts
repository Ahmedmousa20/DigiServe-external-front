import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { STATUS_ENUM } from '@core/enums/status-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-basic-data',
  imports: [TranslateModule, AccordionModule, TableModule, CommonModule],
  templateUrl: './basic-data.component.html',
  styleUrl: './basic-data.component.scss',
})
export class BasicDataComponent implements OnChanges, OnInit {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  languageService = inject(LanguageService);
  mediaCoverageAr = '';
  mediaCoverageEn = '';
  onEditClick() {
    this.edit.emit();
  }

  ngOnInit(): void {
    this.setLookupsStrings();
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

  canMakeDecision(): boolean {
    return this.data?.fkStatusId != STATUS_ENUM.PENDING_REQUEST_SELECTION;
  }

  setLookupsStrings() {
    this.mediaCoverageAr = (this.data?.informativeMediaCoverageLevels ?? [])
      .map((x: any) => x?.mediaCoverageLevel?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.mediaCoverageEn = (this.data?.informativeMediaCoverageLevels ?? [])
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
}
