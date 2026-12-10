import { LanguageService } from '@/services/shared/language.service';
import { DatePipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-modification-main-request-details',
  imports: [TranslatePipe, DatePipe],
  templateUrl: './modification-main-request-details.component.html',
  styleUrl: './modification-main-request-details.component.scss',
})
export class ModificationMainRequestDetailsComponent {
  @Input() data: any | null = null;
  @Input() parentApplicationNumber: any | null = null;
  @Output() navigate = new EventEmitter<void>();

  languageService = inject(LanguageService);

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.languageService.getArAndEnProperty(item, baseProperty);
  }

  navigateToParent() {
    this.navigate.emit();
  }
}
