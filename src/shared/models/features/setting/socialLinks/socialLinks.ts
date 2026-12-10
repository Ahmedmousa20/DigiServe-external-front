import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { aboutUsInterceptor } from '@core/interceptors/model-interceptors/lookups/about-us.interceptor';
import { SocialLinksInterceptor } from '@core/interceptors/model-interceptors/setting/social-media.interceptor';
import { FactoryService } from '@core/services/factory-service';
import { SocialLinksService } from '@core/services/setting/SocialLinks/socialLinks.service';
import { LanguageService } from '@core/services/shared/language.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new SocialLinksInterceptor();

@InterceptModel({ send, receive })
export class SocialLinks extends BaseCrudModel<SocialLinks, SocialLinksService> {
  override $$__service_name__$$: string = 'SocialLinksService';
  declare snapChatLink: string;
  declare linkedInLink: string;
  declare siteLink: string;
  declare snapChatLinkActivation: boolean;
  declare linkedInActivation: boolean;
  declare siteActivation: boolean;
  declare concurrencyUpdateVersion: boolean;
  private languageService?: LanguageService;

  constructor() {
    super();
    this.languageService = FactoryService.getService('LanguageService');
  }

  //   getName(): string {
  //     return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
  //       ? this.address
  //       : this.addressAr;
  //   }

  buildForm() {
    const {
      snapChatLink,
      linkedInLink,
      siteLink,
      snapChatLinkActivation,
      siteActivation,
      linkedInActivation,
    } = this;
    return {
      SnapChatLink: [snapChatLink, [Validators.required, CustomValidators.pattern('INVALID_URL')]],
      LinkedInLink: [linkedInLink, [Validators.required, CustomValidators.pattern('INVALID_URL')]],
      SiteLink: [siteLink, [Validators.required, CustomValidators.pattern('INVALID_URL')]],

      LinkedInActivation: [linkedInActivation !== undefined ? linkedInActivation : true],
      SnapChatLinkActivation: [
        snapChatLinkActivation !== undefined ? snapChatLinkActivation : true,
      ],
      SiteActivation: [siteActivation !== undefined ? siteActivation : true],
    };
  }
}
