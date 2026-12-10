import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LanguageService } from '@core/services/shared/language.service';

@Injectable({
  providedIn: 'root'
})
export class TranslateLabelsService {

  constructor(private languageService: LanguageService) {}

  translateLabelsForMultiSelect<T>(
  list: T[] | null | undefined,
  arKey: keyof T,
  enKey: keyof T,
  form?: FormGroup,
  controlName?: string
): (T & { label: string })[] {

  const lang = this.languageService.getCurrentLanguage();

  const updatedList = (list ?? []).map(item => ({
    ...item,
    label: lang === 'ar' ? String(item[arKey] ?? '') : String(item[enKey] ?? '')
  }));

  if (form && controlName) {
    const ctrl = form.get(controlName);
    const value = ctrl?.value;

    if (Array.isArray(value)) {
      // multi-select → نسخ Array
      ctrl?.setValue([...value]);
    } else {
      // single-select → مجرد تحديث FormControl بدون تغيير القيمة
      ctrl?.setValue(value);
    }
  }

  return updatedList;
}}
// how to use it

//  rebuildMediaCoverageLabels() {
//     this.levelMediaCoverage = this.translateLabelsService.translateLabelsForMultiSelect(
//       this.levelMediaCoverage,
//       'lookupAr',
//       'lookupEn',
//       this.form,
//       'informativeMediaCoverageLevels'
//     );
//   }

// and put it in the ngOnInit
//  this.languageService.languageChanged$.subscribe(() => {
//     this.rebuildMediaCoverageLabels();
//   });
