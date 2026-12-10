
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { Group } from '@shared/models/features/group/group';
import { Category } from '@shared/models/features/category/category';
import { Service } from '@shared/models/features/Master/Service/service';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { ActivatedRoute } from '@angular/router';

export interface RegisterSpeakerEventPool {
  economicSections: EconomicSection[];
  groups: Group[];
  categories: Category[];
  services: Service[];
  cities: LookupTypeModel[];
}


export function resolveRegisterSpeakerEventPool(route: ActivatedRoute): RegisterSpeakerEventPool {
  const resolved = route.snapshot.data['eventLookups'] as { lookups: RegisterSpeakerEventPool };
  return {
    economicSections: resolved.lookups.economicSections,
    groups: resolved.lookups.groups,
    categories: resolved.lookups.categories,
    services: resolved.lookups.services,
    cities: resolved.lookups.cities,
  };
}
