import { ModificationPlace } from '@shared/models/features/internship/Modification/forms/ModificationPlace';
import { ModelInterceptorContract } from 'cast-response';

export class ModificationDateInterceptor implements ModelInterceptorContract<ModificationPlace> {
  // يبعث للـ BE بشكل مُسطّح حسب أسماء حقول الـ API
  send(model: any): any {
    return model;
  }

  // يستقبل من الـ BE ويحوّله لموديل مُقسّم للفورم
  receive(model: ModificationPlace): ModificationPlace {
    // هنا افترض إن BE رجّع حقول مُسطّحة، اعمل لها mapping للـ grouped props لو عايز
    // غالبًا هتعمل ده قبل fb.group(...) أو تحقنه في الموديل قبل النداء على buildForm()
    return model;
  }
}
