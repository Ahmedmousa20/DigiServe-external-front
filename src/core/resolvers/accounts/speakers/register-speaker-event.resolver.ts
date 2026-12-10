import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, map, of, Observable } from 'rxjs';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { Group } from '@shared/models/features/group/group';
import { Category } from '@shared/models/features/category/category';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { GroupService } from '@core/services/group/group.service';
import { CategoryService } from '@core/services/category/category.service';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { RegionService } from '@core/services/lookups/region.service';
import { Service } from '@shared/models/features/Master/Service/service';
import { RegisterSpeakerEventPool } from '@features/auth/register/entity/speakers/speaker-register-stepper/registeration-details/helpers/register-speaker-event-pool';

const EMPTY_LOOKUPS: RegisterSpeakerEventPool = {
  economicSections: [],
  groups: [],
  categories: [],
  services: [],
  cities: [],
};

export const RegisterSpeakerEventResolver: ResolveFn<{ lookups: RegisterSpeakerEventPool }> = () => {
  const economicSectionService = inject(EconomicSectionService);
  const groupService = inject(GroupService);
  const categoryService = inject(CategoryService);
  const serviceService = inject(ServiceService);
  const lookupService = inject(RegionService);

  const lookups$: Observable<RegisterSpeakerEventPool> = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([] as EconomicSection[]))
    ),
    groups: groupService.getAll().pipe(
      catchError(() => of([] as Group[]))
    ),
    categories: categoryService.getAll().pipe(
      catchError(() => of([] as Category[]))
    ),
    services: serviceService.getLookup().pipe(
      catchError(() => of([] as Service[]))
    ),
    cities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.CITY).pipe(
      catchError(() => of([] as LookupTypeModel[]))
    ),
  }).pipe(
    catchError(() => of(EMPTY_LOOKUPS))
  );

  return lookups$.pipe(
    map((lookups) => ({ lookups })),
    catchError(() => of({ lookups: EMPTY_LOOKUPS }))
  );
};
