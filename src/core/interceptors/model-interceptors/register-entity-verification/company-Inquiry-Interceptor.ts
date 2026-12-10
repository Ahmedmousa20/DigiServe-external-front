import { PrivacyPolicy } from '@shared/models/features/lookups/privacy/privacy';
import { CompanyInquiry } from '@shared/models/register-entity-verification/company-inquiry-register.model';
import { ModelInterceptorContract } from 'cast-response';
export class CompanyInquiryInterceptor implements ModelInterceptorContract<CompanyInquiry> {
  receive(model: CompanyInquiry): CompanyInquiry {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<CompanyInquiry>): Partial<CompanyInquiry> {
    delete (model as any)['languageService'];
    return model;
  }
}
