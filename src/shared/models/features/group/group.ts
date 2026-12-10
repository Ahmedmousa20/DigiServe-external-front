import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { groupInterceptor } from '@core/interceptors/model-interceptors/group/group.interceptor';
import { GroupService } from '@core/services/group/group.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new groupInterceptor();

@InterceptModel({ send, receive })
export class Group extends BaseCrudModel<Group, GroupService> {
  override $$__service_name__$$: string = 'GroupService';

  declare id: number;
  declare nameAr: string;
  declare nameEn: string;
  declare isActive: boolean;

  constructor() {
    super();
  }
}
