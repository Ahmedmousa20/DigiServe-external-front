import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-event-data-accordion',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './event-data-accordion.component.html',
  styleUrl: './event-data-accordion.component.scss',
})
export class EventDataAccordionComponent {
  @Input() eventData?: any;

  langService = inject(LanguageService);

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getLocalizedValueArAndEn(item, baseProperty);
  }
}
