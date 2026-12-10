import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-consumptive-preview-attendance',
  imports: [TranslatePipe],
  templateUrl: './consumptive-preview-attendance.component.html',
  styleUrl: './consumptive-preview-attendance.component.scss',
})
export class ConsumptivePreviewAttendanceComponent {
  @Input() data: any | null = null;
  targetGroupsAr = '';
  targetGroupsEn = '';

  paymentMethodsAr = '';
  paymentMethodsEn = '';
  attendanceTypeAr = '';
  attendanceTypeEn = '';
  languageService = inject(LanguageService);
  ngOnInit() {
    this.setLookupsStrings();
  }

  setLookupsStrings() {
    this.targetGroupsAr = (this.data?.consumptiveTargetGroups ?? [])
      .map((x: any) => x?.targetGroup?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.targetGroupsEn = (this.data?.consumptiveTargetGroups ?? [])
      .map((x: any) => x?.targetGroup?.lookupEn)
      .filter(Boolean)
      .join(' + ');

    this.paymentMethodsAr = (this.data?.consumptivePaymentMethods ?? [])
      .map((x: any) => x?.paymentMethod?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.paymentMethodsEn = (this.data?.consumptivePaymentMethods ?? [])
      .map((x: any) => x?.paymentMethod?.lookupEn)
      .filter(Boolean)
      .join(' + ');

    this.attendanceTypeAr = (this.data?.consumptiveAttendanceType ?? [])
      .map((x: any) => x?.attendanceType?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.attendanceTypeEn = (this.data?.consumptiveAttendanceType ?? [])
      .map((x: any) => x?.attendanceType?.lookupEn)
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

  get attendanceTypeText(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.attendanceTypeAr
        : this.attendanceTypeEn) || '-'
    );
  }
}
