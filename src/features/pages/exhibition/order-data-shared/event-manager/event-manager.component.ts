import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { DatePipe } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-event-manager',
  imports: [TranslateModule, AccordionModule, TableModule],
  templateUrl: './event-manager.component.html',
  styleUrl: './event-manager.component.scss',
})
export class EventManagerComponent {
  @Input() data: any | null = null;
  languageService = inject(LanguageService);

  get managerName(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.data?.eventManager?.fullNameAr
        : this.data?.eventManager?.fullNameEn) || '-'
    );
  }
}
