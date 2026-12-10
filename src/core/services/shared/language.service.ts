import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { TranslateService } from '@ngx-translate/core';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { FactoryService } from '@core/services/factory-service';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  translateService = inject(TranslateService);
  localStorageService = inject(LocalStorageService);
  private _currentLanguage: string = LANGUAGE_ENUM.ENGLISH.toString();
  languageChanged$: BehaviorSubject<string> = new BehaviorSubject(this._currentLanguage);

  constructor() {
    // Initialize _currentLanguage from localStorage if it exists
    const storedLanguage = this.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE);
    if (storedLanguage) {
      this._currentLanguage = storedLanguage;
      this.translateService.use(storedLanguage);
    }

    FactoryService.registerService('LanguageService', this);
  }

  getCurrentLanguage(): string {
    return this._currentLanguage;
  }

  setLanguage(lang: any) {
    this._currentLanguage = lang;
    this.translateService.use(lang);
    this.localStorageService.set(LOCALSTORAGE_ENUM.LANGUAGE, lang);
    this.languageChanged$.next(this._currentLanguage);
  }

  // this for any tow property name and nameAr (desc and descAr ... etc)
  getLocalizedValueArAndEn(item: any, baseProperty: string): any {
    if (!item || !baseProperty) return '';
    const isEnglish = this.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    const propName = isEnglish ? baseProperty : `${baseProperty}Ar`;
    return item[propName];
  }
    getLocalizedArAndEn(item: any, baseProperty: string): any {
    if (!item || !baseProperty) return '';
    const isEnglish = this.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    const propName = isEnglish ? `${baseProperty}En` : `${baseProperty}Ar`;
    return item[propName];
  }
  getArAndEnProprety = (item: any, baseProperty: string) =>
    this.getLocalizedValueArAndEn(item, baseProperty);

  // this for any tow property name and nameAr (desc and descAr ... etc) dynamic (becouse backend has tow shape of locliazation)
  getLocalizedValueDynamic(item: any, property: string): any {
    if (!item || !property) return '';
    const isEnglish = this.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    const base = property.replace(/Ar$|En$/i, '');
    const arProp = `${base}Ar`;
    const enProp = base in item ? base : `${base}En`;
    if (isEnglish) {
      return item[enProp] ?? item[`${base}En`] ?? item[arProp] ?? '';
    } else {
      return item[arProp] ?? item[base] ?? item[`${base}En`] ?? '';
    }
  }
  // this will it call in component
  getPropretyArAndEnDynamic = (item: any, property: string) =>
    this.getLocalizedValueDynamic(item, property);

  getArAndEnProperty = (item: any, baseProperty: string) =>
    this.getLocalizedValueArAndEn(item, baseProperty);
}
