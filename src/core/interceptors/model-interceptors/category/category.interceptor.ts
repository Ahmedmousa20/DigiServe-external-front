import { Category } from '@shared/models/features/category/category';
import { ModelInterceptorContract } from 'cast-response';

export class categoryInterceptor implements ModelInterceptorContract<Category> {
  send(model: any): any {
    return model;
  }

  receive(model: any): Category {
    const category = new Category();

    category.id = model.id;
    category.nameAr = model.nameAr;
    category.nameEn = model.nameEn;
    category.isActive = model.isActive;

    return category;
  }
}
