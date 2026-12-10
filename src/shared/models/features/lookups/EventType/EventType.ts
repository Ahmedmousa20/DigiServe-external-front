// import { BaseCrudModel } from '@core/abstracts/base-crud-model';
// import { CustomValidators } from '@shared/validators/custom-validators';
// import { Validators } from '@angular/forms';
// import { InterceptModel } from 'cast-response';
// import { LanguageService } from '@core/services/shared/language.service';
// import { LANGUAGE_ENUM } from '@core/enums/language-enum';
// import { FactoryService } from '@core/services/factory-service';
// import { EventTypeService } from '@core/services/EventType/EventType.service';
// import { EventTypeInterceptor } from '@core/interceptors/model-interceptors/lookups/EventType/EventType.interceptor';

// const { send, receive } = new EventTypeInterceptor();

// @InterceptModel({ send, receive })
// export class EventType extends BaseCrudModel<EventType, EventTypeService> {
//   override $$__service_name__$$: string = 'EventTypeService';
//   declare eventTypeE: string;
//   declare eventTypeAr: string;
//   declare isActive: number;
//   private languageService?: LanguageService;

//   constructor() {
//     super();
//     this.languageService = FactoryService.getService('LanguageService');
//   }

//   getName(): string {
//     return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
//       ? this.eventTypeE
//       : this.eventTypeAr;
//   }

//   buildForm() {
//     const { eventTypeAr, eventTypeE, isActive } = this;
//     return {
//       eventTypeAr: [
//         eventTypeAr,
//         [
//           Validators.required,
//           Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
//           Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
//           CustomValidators.pattern('AR_NUM'),
//         ],
//       ],
//       eventTypeE: [
//         eventTypeE,
//         [
//           Validators.required,
//           Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
//           Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
//           CustomValidators.pattern('ENG_NUM'),
//         ],
//       ],
//       isActive: [isActive !== undefined ? isActive : true],
//     };
//   }
// }
