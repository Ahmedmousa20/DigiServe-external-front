import { LanguageService } from '@/services/shared/language.service';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-modification-reason',
  imports: [TranslatePipe],
  templateUrl: './modification-reason.component.html',
  styleUrl: './modification-reason.component.scss',
})
export class ModificationReasonComponent {
  @Input() data: any | null = null;
  languageService = inject(LanguageService);
  getArAndEnProprety(item: any, baseProperty: string) {
    return this.languageService.getArAndEnProperty(item, baseProperty);
  }
}
