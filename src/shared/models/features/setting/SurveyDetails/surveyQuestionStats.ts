import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { FactoryService } from '@core/services/factory-service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { inject } from '@angular/core';
import { InterceptModel } from 'cast-response';

export class SurveyQuestionStats {
  declare surveyQuestionId: number;
  declare question_Ar?: string;
  declare question_En?: string;

  declare firstValue_Ar?: string;
  declare firstValue_En?: string;
  declare secondValue_Ar?: string;
  declare secondValue_En?: string;
  declare thirdValue_Ar?: string;
  declare thirdValue_En?: string;

  declare totalAnswers: number;
  declare numberOfFirstAnswers: number;
  declare numberOfSecondAnswers: number;
  declare numberOfThirdAnswers: number;

  private languageService!: LanguageService;

  constructor() {
    this.languageService = FactoryService.getService('LanguageService');
  }
  getName() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? this.question_Ar
      : this.question_En;
  }

  getFirstValue() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? this.firstValue_Ar
      : this.firstValue_En;
  }

  getSecondValue() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? this.secondValue_Ar
      : this.secondValue_En;
  }

  getThirdValue() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
      ? this.thirdValue_Ar
      : this.thirdValue_En;
  }
}
