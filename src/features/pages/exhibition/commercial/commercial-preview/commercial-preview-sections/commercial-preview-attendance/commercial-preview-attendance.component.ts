import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-commercial-preview-attendance',
  imports: [TranslatePipe, AccordionModule, TableModule],
  templateUrl: './commercial-preview-attendance.component.html',
  styleUrl: './commercial-preview-attendance.component.scss',
})
export class CommercialPreviewAttendanceComponent {
  @Input() data: any | null = null;
  targetGroupsAr = '';
  targetGroupsEn = '';

  paymentMethodsAr = '';
  paymentMethodsEn = '';
  languageService = inject(LanguageService);
  ngOnInit() {
    this.setLookupsStrings();
  }

setLookupsStrings() {

  const targetGroups =
    this.data?.commercialTargetGroups?.length
      ? this.data.commercialTargetGroups
      : (this.data?.summitTargetGroups ?? []);

  this.targetGroupsAr = targetGroups
    .map((x: any) => x?.targetGroup?.lookupAr || x?.targetEntity?.lookupAr)
    .filter(Boolean)
    .join(' + ');

  this.targetGroupsEn = targetGroups
    .map((x: any) => x?.targetGroup?.lookupEn || x?.targetEntity?.lookupEn)
    .filter(Boolean)
    .join(' + ');

  if (!this.targetGroupsAr && !this.targetGroupsEn) {
    this.targetGroupsAr = this.data?.groupName ?? '';
    this.targetGroupsEn = this.data?.groupName ?? '';
  }

  this.paymentMethodsAr = (this.data?.commercialPaymentMethods ?? [])
    .map((x: any) => x?.paymentMethod?.lookupAr)
    .filter(Boolean)
    .join(' + ');

  this.paymentMethodsEn = (this.data?.commercialPaymentMethods ?? [])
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
}
