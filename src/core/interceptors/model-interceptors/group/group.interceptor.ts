import { Group } from '@shared/models/features/group/group';
import { ModelInterceptorContract } from 'cast-response';

export class groupInterceptor implements ModelInterceptorContract<Group> {
  send(model: any): any {
    return model;
  }

  receive(model: any): Group {
    const group = new Group();

    group.id = model.id;
    group.nameAr = model.nameAr;
    group.nameEn = model.name; // API returns 'name' for English, not 'nameEn'
    group.isActive = model.isActive;

    return group;
  }
}
