import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { ModelInterceptorContract } from 'cast-response';

export class TermsAndConditionInterceptor implements ModelInterceptorContract<TermsAndCondition> {
  receive(model: TermsAndCondition): TermsAndCondition {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<TermsAndCondition>): Partial<TermsAndCondition> {
    delete (model as any)['languageService'];
    return model;
  }
}
