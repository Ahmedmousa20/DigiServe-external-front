import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-seminar-data-and-participant',
  imports: [CommonModule, TableModule, TranslatePipe],
  templateUrl: './seminar-data-and-participant.component.html',
  styleUrl: './seminar-data-and-participant.component.scss',
})
export class SeminarDataAndParticipantComponent implements OnChanges {
  @Input() data: any | null = null;

  private readonly languageService = inject(LanguageService);
  private targetEntityAr = '';
  private targetEntityEn = '';

  ngOnChanges(): void {
    const targetEntities = this.data?.summitTargetEntities ?? [];

    this.targetEntityAr = targetEntities
      .map((item: any) => item?.targetEntity?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.targetEntityEn = targetEntities
      .map((item: any) => item?.targetEntity?.lookupEn)
      .filter(Boolean)
      .join(' + ');
  }

  get targetEntityText(): string {
    if (!this.targetEntityAr && !this.targetEntityEn) {
      return this.data?.otherTargetEntity ?? '-';
    }

    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? this.targetEntityAr
      : this.targetEntityEn;
  }
}
