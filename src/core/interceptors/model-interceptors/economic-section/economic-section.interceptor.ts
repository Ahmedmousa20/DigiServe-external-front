import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { ModelInterceptorContract } from 'cast-response';

export class economicSectionInterceptor implements ModelInterceptorContract<EconomicSection> {
  send(model: any): any {
    return model;
  }

  receive(model: any): EconomicSection {
    const economicSection = new EconomicSection();
    
    economicSection.id = model.id;
    economicSection.nameAr = model.nameAr;
    economicSection.nameEn = model.nameEn;
    economicSection.isActive = model.isActive;

    return economicSection;
  }
}
