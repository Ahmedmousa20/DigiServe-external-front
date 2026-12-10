import { Component, inject, input, OnInit } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { debounceTime, map, Observable, startWith } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { VALIDATION_ERROR_KEYS } from '@shared/validators/core/validation-patterns';
@Component({
  selector: 'app-validation-messages',
  imports: [TranslateModule, AsyncPipe],
  standalone: true,
  templateUrl: './validation-message.component.html',
  styleUrl: './validation-message.component.scss',
})
export class ValidationMessagesComponent implements OnInit {
  control = input.required<AbstractControl>();
  requiredMessage = input<string>();
  activeErrors$!: Observable<{ key: string; value: any }[]>;
  errorKey = ValidationErrorKeyEnum;
  translateService = inject(TranslateService);
  ngOnInit(): void {
    const ctrl = this.control();
    if (!ctrl) return;

    this.activeErrors$ = ctrl.statusChanges.pipe(
      startWith(null), // trigger immediately
      debounceTime(100),
      map(() => {
        const errors = ctrl.errors || {};
        return Object.entries(errors).map(([key, value]) => ({ key, value }));
      })
    );
  }

  getMessage(key: string): string | null {
    const error = this.control().errors?.[key];
    const requiredOverride = key === ValidationErrorKeyEnum.REQUIRED ? this.requiredMessage() : undefined;
    const messageKey =
      key === VALIDATION_ERROR_KEYS.INVALID_FORMAT && error?.pattern === 'POSITIVE_NUMBERS'
        ? ValidationErrorKeyEnum.MIN_NUM_1_9
        : key;
    const message = requiredOverride ?? this.validationMessages[messageKey as ValidationErrorKeyEnum];

    if (!message) return null;
    // Object errors (e.g. { expected }) fill {{param}} placeholders of the translation
    const translatedMessage = this.translateService.instant(
      message,
      error && typeof error === 'object' ? error : undefined
    );

    // Handle dynamic messages with parameters
    if (error && typeof error === 'object') {
      return this.formatMessage(translatedMessage, error);
    }

    // Return the translated message, not the key
    return translatedMessage;
  }

  private formatMessage(message: string, errorData: any): string {
    // Handle maxlength and minlength with dynamic values
    if (errorData.requiredLength !== undefined) {
      return message.replace('{length}', errorData.requiredLength.toString());
    }

    // min only
    if (errorData.min !== undefined && errorData.actual !== undefined) {
      return message
        .replace('{min}', this.unwrap(errorData.min, 'min').toString())
        .replace('{actual}', errorData.actual.toString());
    }

    // max only
    if (errorData.max !== undefined && errorData.actual !== undefined) {
      return message
        .replace('{max}', this.unwrap(errorData.max, 'max').toString())
        .replace('{actual}', errorData.actual.toString());
    }
    return message;
  }
  unwrap = (val: any, key: string) => {
    if (typeof val === 'object' && val !== null && key in val) {
      return val[key]; // return the nested numeric value
    }
    return val; // already a number
  };

  validationMessages: Record<ValidationErrorKeyEnum, string> = {
    [ValidationErrorKeyEnum.REQUIRED]: 'COMMON.REQUIRED_FIELD',
    [ValidationErrorKeyEnum.AR_NUM]: 'COMMON.ARABIC_ONLY',
    [ValidationErrorKeyEnum.ENG_NUM]: 'COMMON.ENGLISH_ONLY',
    [ValidationErrorKeyEnum.MIN_LENGTH]: 'COMMON.MIN_LENGTH',
    [ValidationErrorKeyEnum.MAX_LENGTH]: 'COMMON_ERROR_VALIDATION_INPUT.MAX_LENGTH',
    [ValidationErrorKeyEnum.MIN]: 'COMMON.MIN_VALUE',
    [ValidationErrorKeyEnum.MAX]: 'COMMON.MAX_VALUE',
    [ValidationErrorKeyEnum.START_AFTER_END]: 'COMMON.START_BEFORE_END',
    [ValidationErrorKeyEnum.TIME_FROM_AFTER_TIME_TO]: 'COMMON.TIME_FROM_BEFORE_TIME_TO',
    [ValidationErrorKeyEnum.TIME_TO_NOT_AFTER_FROM]: 'COMMON.TIME_TO_MUST_BE_AFTER_FROM',
    [ValidationErrorKeyEnum.EMAIL]: 'COMMON_ERROR_VALIDATION_INPUT.EMAIL_VALIDATION',
    [ValidationErrorKeyEnum.STRONG_PASSWORD]: 'COMMON.STRONG_PASSWORD',
    [ValidationErrorKeyEnum.NATIONAL_ID]: 'COMMON.NATIONAL_ID_VALIDATION',
    [ValidationErrorKeyEnum.PHONE_NUMBER]: 'COMMON.PHONE_NUMBER_VALIDATION',
    [ValidationErrorKeyEnum.POSITIVE_NUMBER]: 'COMMON.POSITIVE_NUMBER_ONLY',
    [ValidationErrorKeyEnum.INVALID_NUMBER]: 'COMMON.INVALID_NUMBER',
    [ValidationErrorKeyEnum.NUMBER_RANGE]: 'COMMON.NUMBER_RANGE',
    [ValidationErrorKeyEnum.PASSWORD]: 'COMMON.PASSWORD_VALID',
    [ValidationErrorKeyEnum.SAUDI_NUMBER]: 'COMMON.SAUDI_NUMBER',
    [ValidationErrorKeyEnum.EXPERATION_DATE_AFTER_START_DATE]:
      'COMMON_ERROR_VALIDATION_INPUT.EXPERATION_DATE_AFTER_START_DATE',
    [ValidationErrorKeyEnum.MIN_NUM_1_9]: 'COMMON_ERROR_VALIDATION_INPUT.MIN_NUM_1_9',
    [ValidationErrorKeyEnum.INVALID_URL]: 'COMMON.INVALID_URL',
    // CustomValidators.pattern('URL') reports its error under the pattern name
    [ValidationErrorKeyEnum.URL]: 'COMMON.INVALID_URL',
    [ValidationErrorKeyEnum.ENG_NUMMBER_ONLY]: 'COMMON_ERROR_VALIDATION_INPUT.ENG_NUMMBER_ONLY',
    [ValidationErrorKeyEnum.MISMATCH]: 'CHANGE_PASSWORD.PASSWORD_MISMATCH',
    [ValidationErrorKeyEnum.NUMBER_WITH_COUNTRY_CODE]: 'COMMON.NUMBER_WITH_COUNTRY_CODE',
    // Event Venue specific validation errors
    [ValidationErrorKeyEnum.NOT_ZERO]: 'WORKSHOP.VALIDATION.NOT_ZERO',
    [ValidationErrorKeyEnum.NOT_POSITIVE]: 'WORKSHOP.VALIDATION.NOT_POSITIVE',
    [ValidationErrorKeyEnum.EMPTY_ARRAY]: 'WORKSHOP.VALIDATION.EMPTY_ARRAY',
    [ValidationErrorKeyEnum.NOT_ARRAY]: 'WORKSHOP.VALIDATION.NOT_ARRAY',
    [ValidationErrorKeyEnum.HALLS_REQUIRED_FOR_HOTELS]: 'WORKSHOP.VALIDATION.HALLS_REQUIRED_FOR_HOTELS',
    [ValidationErrorKeyEnum.CITY_NOT_IN_REGION]: 'WORKSHOP.VALIDATION.CITY_NOT_IN_REGION',
    [ValidationErrorKeyEnum.LOCATION_NOT_IN_CITY]: 'WORKSHOP.VALIDATION.LOCATION_NOT_IN_CITY',
    [ValidationErrorKeyEnum.HALLS_NOT_IN_LOCATION]: 'WORKSHOP.VALIDATION.HALLS_NOT_IN_LOCATION',
    [ValidationErrorKeyEnum.HALLS_TABLE_EMPTY]: 'INFORMATIVE.AT_LEAST_ONE_HALL',
    [ValidationErrorKeyEnum.INSUFFICIENT_HALL_CAPACITY]: 'INFORMATIVE.HALL_CAPACITY_LESS_THAN_ATTENDEES',
    [ValidationErrorKeyEnum.HALLS_NOT_MATCH_ZONES]: 'INFORMATIVE.HALLS_COUNT_MUST_MATCH_AREAS',
    [ValidationErrorKeyEnum.MIN_CO_EVENTS_REQUIRED]: 'CONSUPMTION.MIN_CO_EVENTS_REQUIRED',
    [ValidationErrorKeyEnum.MIN_SPONSORS_REQUIRED]: 'CONSUPMTION.MIN_SPONSORS_REQUIRED',
    [ValidationErrorKeyEnum.MIN_PRODUCTS_REQUIRED]: 'VALIDATION.MIN_PRODUCTS_REQUIRED',
    [ValidationErrorKeyEnum.PRODUCTS_MAX_AND_TOTAL]: 'VALIDATION.PRODUCTS_MAX_AND_TOTAL',
    [ValidationErrorKeyEnum.PARTICIPATION_PERCENT_MUST_EQUAL_100]:
      'VALIDATION.PARTICIPATION_PERCENT_MUST_EQUAL_100',
    [ValidationErrorKeyEnum.AGREEMENT_REQUIRED]: 'COMMON.AGREEMENT_REQUIRED_TO_SUBMIT',
    [ValidationErrorKeyEnum.EXHIBITION_AREA_EXCEEDS_EVENT_AREA]:
      'SUMMIT.EXHIBITION_AREA_EXCEEDS_EVENT_AREA',
    [ValidationErrorKeyEnum.EXHIBITION_AREA_EQUALS_EVENT_AREA]:
      'SUMMIT.EXHIBITION_AREA_EQUALS_EVENT_AREA',
    [ValidationErrorKeyEnum.UNIFIED_NUMBER]: 'COMMON.UNIFIED_NUMBER',
    [ValidationErrorKeyEnum.INVALID_TIME_RANGE]: 'COMMON.INVALID_TIME_RANGE',
    [ValidationErrorKeyEnum.WEBSITE]: 'COMMON.WEBSITE',
    [ValidationErrorKeyEnum.WHITE_SPACES]: 'COMMON.WHITE_SPACES',
    [ValidationErrorKeyEnum.NATIONAL_ID_REGISTERED]: 'COMMON.AUTH_USER_NAME_EXISTS',
    [ValidationErrorKeyEnum.EMAIL_REGISTERED]: 'COMMON.AUTH_Email_EXISTS',
    [ValidationErrorKeyEnum.PHONE_REGISTERED]: 'COMMON.PHONE_ALREADY_EXIST',
    [ValidationErrorKeyEnum.EXHIBITION_CENTERS_ACTIVITY_REQUIRED]:
      'HOSTING_VENUES_REG.EXHIBITION_CENTERS_ACTIVITY_REQUIRED',
  };
}




