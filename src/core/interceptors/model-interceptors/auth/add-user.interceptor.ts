import { map } from 'rxjs';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { ModelInterceptorContract } from 'cast-response';
import { formatDateToISO } from '@core/utils/general-helper';
import { UserMangment } from '@shared/models/auth/add-user/add-user';

export class UserMangmentInterceptor implements ModelInterceptorContract<UserMangment> {
  receive(model: UserMangment): UserMangment {
    // Here you can modify the model after receiving it from the server
    model.privileges = model.privileges ? JSON.parse(model.privileges) : [];
    return model;
  }
  send(model: Partial<UserMangment>): Partial<UserMangment> {
    delete (model as any)['languageService'];
    (model as any).nationalId = '12222222';
    (model as any).fullName = model.firstName + ' ' + model.lastName;
    (model as any).fullNameAr = model.firstNameAr + ' ' + model.lastNameAr;

    return model;
  }
}
