import { userProfile } from '@shared/models/features/Login/Profile';
import { ModelInterceptorContract } from 'cast-response';
export class ProfileInterceptor implements ModelInterceptorContract<userProfile> {
  receive(model: userProfile): userProfile {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<userProfile>): Partial<userProfile> {
    delete (model as any)['languageService'];
    delete (model as any)['termsAccepted'];

    return model;
  }
}
