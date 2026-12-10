import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-metting-modification-place',
  imports: [TranslatePipe, AccordionModule, TableModule, CommonModule],
  templateUrl: './metting-modification-place.component.html',
  styleUrl: './metting-modification-place.component.scss',
})
export class MettingModificationPlaceComponent {
  @Input() data: any | null = null;
  readonly langService = inject(LanguageService);

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getPropretyArAndEnDynamic(item, baseProperty);
  }
}
