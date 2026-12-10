import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@core/services/shared/language.service';

@Component({
  selector: 'app-host-location-accordion',
  standalone: true,
  imports: [CommonModule, TableModule, TranslateModule],
  templateUrl: './host-location-accordion.component.html',
  styleUrl: './host-location-accordion.component.scss',
})
export class HostLocationAccordionComponent {
  @Input() hostPlace?: any;
  langService = inject(LanguageService);
  get halls(): any[] {
    return this.hostPlace?.requestHalls ?? [];
  }

  getLocalizedArAndEn(item: any, baseProperty: string) {
    return this.langService.getLocalizedArAndEn(item, baseProperty);
  }
  getLocalizedValueArAndName(item: any, baseProperty: string) {
    return this.langService.getLocalizedValueArAndEn(item, baseProperty);
  }
}
