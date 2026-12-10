import { PrivacyPolicy } from '@shared/models/features/lookups/privacy/privacy';
import { ModelInterceptorContract } from 'cast-response';
export class PrivacyInteceptor implements ModelInterceptorContract<PrivacyPolicy> {
  receive(model: PrivacyPolicy): PrivacyPolicy {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<PrivacyPolicy>): Partial<PrivacyPolicy> {
    delete (model as any)['languageService'];
    return model;
  }
}
