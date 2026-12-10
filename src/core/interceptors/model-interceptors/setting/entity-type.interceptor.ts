import { EntityType } from '@shared/models/features/setting/EntityType/entity-type';
import { HttpInterceptorFn } from '@angular/common/http';
import { ModelInterceptorContract } from 'cast-response';

export class entityTypeInterceptor implements ModelInterceptorContract<EntityType> {
  send(model: Partial<EntityType>): Partial<EntityType> {
    delete (model as any)['languageService'];
    return model;
  }
  receive(model: EntityType): EntityType {
    return model;
  }
  
};
