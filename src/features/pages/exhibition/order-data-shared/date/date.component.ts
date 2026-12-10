import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { STATUS_ENUM } from '@core/enums/status-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-date',
  imports: [TranslateModule, AccordionModule, TableModule, DatePipe, CommonModule],
  templateUrl: './date.component.html',
  styleUrl: './date.component.scss',
})
export class DateComponent {
  @Input() data: any | null = null;
  @Output() edit = new EventEmitter<void>();
  onEditClick() {
    this.edit.emit();
  }
  targetGroupsAr = '';
  targetGroupsEn = '';

  paymentMethodsAr = '';
  paymentMethodsEn = '';
  languageService = inject(LanguageService);

  ngOnInit() {
    this.setLookupsStrings();
  }

  setLookupsStrings() {
    this.targetGroupsAr = (this.data?.informativeTargetGroups ?? [])
      .map((x: any) => x?.targetGroup?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.targetGroupsEn = (this.data?.informativeTargetGroups ?? [])
      .map((x: any) => x?.targetGroup?.lookupEn)
      .filter(Boolean)
      .join(' + ');

    this.paymentMethodsAr = (this.data?.informativePaymentMethods ?? [])
      .map((x: any) => x?.paymentMethod?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.paymentMethodsEn = (this.data?.informativePaymentMethods ?? [])
      .map((x: any) => x?.paymentMethod?.lookupEn)
      .filter(Boolean)
      .join(' + ');
  }

  get targetGroupsText(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.targetGroupsAr
        : this.targetGroupsEn) || '-'
    );
  }

  get paymentMethodsText(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.paymentMethodsAr
        : this.paymentMethodsEn) || '-'
    );
  }

  canMakeDecision(): boolean {
    return this.data?.fkStatusId != STATUS_ENUM.PENDING_REQUEST_SELECTION;
  }
}
