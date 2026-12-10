import { ModelInterceptorContract } from 'cast-response';
import { SocialLinks } from '@shared/models/features/setting/socialLinks/socialLinks';

export class SocialLinksInterceptor implements ModelInterceptorContract<SocialLinks> {
  receive(model: SocialLinks): SocialLinks {
    return model;
  }
  send(model: Partial<SocialLinks>): Partial<SocialLinks> {
    delete (model as any)['languageService'];
    return model;
  }
}
