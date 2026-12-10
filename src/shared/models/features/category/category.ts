import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { categoryInterceptor } from '@core/interceptors/model-interceptors/category/category.interceptor';
import { CategoryService } from '@core/services/category/category.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new categoryInterceptor();

@InterceptModel({ send, receive })
export class Category extends BaseCrudModel<Category, CategoryService> {
  override $$__service_name__$$: string = 'CategoryService';

  declare id: number;
  declare nameAr: string;
  declare nameEn: string;
  declare isActive: boolean;
  declare fKClassificationGroupId?: number; // This matches your API response

  constructor() {
    super();
  }
}
