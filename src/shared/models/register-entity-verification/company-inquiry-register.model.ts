import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { CompanyInquiryInterceptor } from '@core/interceptors/model-interceptors/register-entity-verification/company-Inquiry-Interceptor';
import { FactoryService } from '@core/services/factory-service';
import { CompanyInquiryService } from '@core/services/features/company-inquiry-register.service';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new CompanyInquiryInterceptor();

@InterceptModel({ send, receive })
export class CompanyInquiry extends BaseCrudModel<CompanyInquiry, CompanyInquiryService> {
  override $$__service_name__$$: string = 'CompanyInquiryService';

  // Linked account info
  declare entityTypeId: number;
  declare userProfileId: number;
  declare statusId: number;
  declare number: number;
  declare phoneNumber: string;
  declare isPhoneNumberVerified: boolean;
  declare name: string;
  declare nameAr: string;
  declare email: string;

  // Company info
  declare unionNumber: string;
  declare activityCommercialType: string;
  declare activityCommercialTypeAr: string;
  declare sourceCommercialName: string | null;
  declare companyName: string;
  declare companyNameAr: string;
  declare licanceStatus: string;
  declare licanceStatusAr: string;
  declare startLicanceDate: string;
  declare annualConfirmationDate: string;
  declare companyPhoneNumber: string;
  declare companyType: string;
  declare companyTypeAr: string;
  declare ownerName: string | null;
  declare ssn: string;
  declare regionName: string;
  declare regionNameAr: string;
  declare city: string;
  declare cityAr: string;
  declare websiteUrl: string | null;
  declare isEmailVerified: boolean;
  declare linkedAccountId: number;
  declare id: number;
 declare confirmationDate: Date


  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  getName(): string {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? this.name
      : this.nameAr;
  }

  buildForm() {
    const { unionNumber, confirmationDate  } = this;

    return {
      unionNumber: [
        unionNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.UNION_NUMBER),
          Validators.minLength(CustomValidators.defaultLengths.UNION_NUMBER),
          CustomValidators.pattern('ENG_NUMMBER_ONLY'),
        ],
      ],
    };
  }
}
