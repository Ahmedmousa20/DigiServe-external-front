import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { economicSectionInterceptor } from '@core/interceptors/model-interceptors/economic-section/economic-section.interceptor';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new economicSectionInterceptor();

@InterceptModel({ send, receive })
export class EconomicSection extends BaseCrudModel<EconomicSection, EconomicSectionService> {
  override $$__service_name__$$: string = 'EconomicSectionService';

  declare id: number;
  declare nameAr: string;
  declare nameEn: string;
  declare isActive: boolean;

  constructor() {
    super();
  }
}
