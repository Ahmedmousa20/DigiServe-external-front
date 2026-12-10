import { Workshop } from '@shared/models/features/workshop/workshop';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { WorkshopModificationService } from '@core/services/workshop/Modification/workshop-modification.service';
import { WorkshopService } from '@core/services/workshop/workshop.service';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { WorkShopModificationDetails } from '@shared/models/features/workshop/Modification/workshopModification-details';
import { WorkShopModification } from '@shared/models/features/workshop/Modification/workshopModification';
import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { WorkShopDetails } from '@shared/models/features/workshop/workshop-details';
import { CancellationService } from '@core/services/workshop/Cancellation/cancellation.service';
import { CancellationDetails } from '@shared/models/features/workshop/Cancellation/forms/Cancellation-details';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { EMPTY, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
export interface WorkshopPlaceResolveResult {
  // في حالة create
  workshopDetails?: WorkShopDetails | null;

  // في حالة update
  workshopModificationDetails?: WorkShopModificationDetails;

  // lookup data مشتركة
  regions: LookupTypeModel[];
  permenantPlace: any[];
  temporaryPlace: any[];

  // lookup data معتمدة على region/city/location من الـ details
  cities: LookupTypeModel[];
  capabilitiesHeadquarters: any[];
  halls: any[];
}

export const workshopModificationGetPagedResolver: ResolveFn<
  PagedResult<WorkShopModificationDetails>
> = (route) => {
  const service = inject(WorkshopModificationService);
  const id = route.paramMap.get('workshopModificationId');
  if (!id) throw new Error('WorkshopModification ID is required');

  const req = service
    .getPagedBuilder<WorkShopModificationDetails>()
    .selectAll(new WorkShopModificationDetails())
    .filter('id', '=', id)
    .include('WorkshopModificationHalls', ['FKHallId', 'FKWorkshopModificationId'])
    .build();

  return service.executePaged(req);
};
export const workshopGetPagedResolver: ResolveFn<PagedResult<Workshop>> = (route) => {
  const service = inject(WorkshopService);
  const id = route.paramMap.get('requestNumber');
  var m = new WorkShopDetails();
  if (!id) throw new Error('WorkshopModification ID is required');
  const req = service
    .getPagedBuilder<WorkShopDetails>()
    .selectAll(m)
    .filter('requestNumber', '=', id)
    .include(`${m.halls}`, ['fkHallId'])
    .include('Service', ['nameAr', 'name', 'id'])
    .include('Lookup', ['lookupAr', 'lookupEn'])
    .include('Category', ['nameAr', 'nameEn'])
    .include('Location', ['NameAr', 'NameEn'])
    .include('Region', ['lookupAr', 'lookupEn'])
.include('City', ['SubLookupAr', 'SubLookupEn'])    .build();

  return service.executePaged(req);
};

export const workshopPlaceResolver: ResolveFn<WorkshopPlaceResolveResult> = (route) => {
  const enumValueService = inject(EnumValueService);
  const lookupService = inject(RegionService);
  const workshopService = inject(WorkshopService);
  const workshopModificationService = inject(WorkshopModificationService);
  const router = inject(Router);

  const workshopId = route.paramMap.get('requestNumber'); // الـ Workshop الأساسي
  const modificationId = route.paramMap.get('workshopModificationRequestNumber'); // التعديل (إن وجد)

  if (!workshopId && !modificationId) {
    throw new Error('Route must contain either "id" or "workshopModificationId".');
  }

  // ---------- Base Lookups (لا تعتمد على الـ workshop) ----------
  const baseLookups$ = forkJoin({
    regions: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
    temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),
  });

  // ---------- Helper: تحميل الـ Workshop الأساسي ----------
  const loadBaseWorkshop$ = (id: string) => {
    const w = new WorkShopDetails();

    const req = workshopService
      .getPagedBuilder<WorkShopDetails>()
      .selectAll(w)
      .filter('requestNumber', '=', id)
      .include(`Halls`, ['fkHallId'])
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
    .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .build();

    return workshopService.executePaged(req).pipe(
      tap((resp) => {
      }),
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      })
    );
  };

  // ============ حالة UPDATE (فيها WorkshopModification + BaseWorkshop) ============
  if (modificationId) {
    const m = new WorkShopModificationDetails();
// helpers (يفضل فوق داخل resolver)
const safeCities$ = (regionId?: number | null) =>
  regionId && regionId > 0 ? lookupService.getSubLookupByLookupId(regionId) : of([]);

const safeCapabilities$ = (cityId?: number | null) =>
  cityId && cityId > 0 ? lookupService.getCapabilitiesHeadquarters(cityId) : of([]);

const safeHalls$ = (locationId?: number | null) =>
  locationId && locationId > 0 ? lookupService.getHalls(locationId) : of([]);
    const req = workshopModificationService
      .getPagedBuilder<WorkShopModificationDetails>()
      .selectAll(m)
      .filter('requestNumber', '=', modificationId)
      .include('WorkshopModificationHalls', ['FKHallId', 'FKWorkshopModificationId'])
      .build();

    return workshopModificationService.executePaged(req).pipe(
      tap((resp) => {
        console.log('Modification resolver -> id:', modificationId, 'raw result:', resp);
      }),
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      }),
      switchMap((modDetails: WorkShopModificationDetails | null) => {
        if (!modDetails) {
          router.navigate(['/workshops/not-found']);
          return EMPTY;
        }

        // نحمّل الـ base workshop باستخدام workshopId من الـ route
        const baseWorkshop$ = workshopId ? loadBaseWorkshop$(workshopId) : of(null);

return forkJoin({
  base: baseLookups$,
  baseWorkshop: baseWorkshop$,
}).pipe(
  switchMap(({ base, baseWorkshop }) => {
    // ✅ هنا نفس شرطك بتاع component
    const placeSrc =
      !modDetails.isPlaceChanged && baseWorkshop ? baseWorkshop : modDetails;

    return forkJoin({
      base: of(base),
      baseWorkshop: of(baseWorkshop),
      cities: safeCities$(placeSrc.fkRegionId),
      capabilitiesHeadquarters: safeCapabilities$(placeSrc.fkCityId),
      halls: safeHalls$(placeSrc.fkLocationId),
    });
  }),
  map((all) => ({
    baseWorkshopDetails: all.baseWorkshop,
    workshopModificationDetails: modDetails,

    regions: all.base.regions,
    permenantPlace: all.base.permenantPlace,
    temporaryPlace: all.base.temporaryPlace,

    cities: all.cities,
    capabilitiesHeadquarters: all.capabilitiesHeadquarters,
    halls: all.halls,
  }) as WorkshopPlaceResolveResult)
);

      })
    );
  }

  // ============ حالة CREATE (لا يوجد تعديل، فقط BaseWorkshop) ============
  if (!workshopId) {
    // احتياطي لو المسار create ما فيهوش id (يفضل ما يحصلش)
    router.navigate(['/workshops/not-found']);
    return EMPTY;
  }

  return loadBaseWorkshop$(workshopId).pipe(
    switchMap((details: WorkShopDetails | null) => {
      if (!details) {
        router.navigate(['/workshops/not-found']);
        return EMPTY;
      }

      return forkJoin({
        base: baseLookups$,
        // في create هنستخدم بيانات الـ Workshop الأساسي في lookups
        cities: lookupService.getSubLookupByLookupId(details.fkRegionId ?? 0),
        capabilitiesHeadquarters: lookupService.getCapabilitiesHeadquarters(details.fkCityId ?? 0),
        halls: lookupService.getHalls(details.fkLocationId ?? 0),
      }).pipe(
        map(
          (all) =>
            ({
              baseWorkshopDetails: details,
              workshopModificationDetails: null,

              regions: all.base.regions,
              permenantPlace: all.base.permenantPlace,
              temporaryPlace: all.base.temporaryPlace,

              cities: all.cities,
              capabilitiesHeadquarters: all.capabilitiesHeadquarters,
              halls: all.halls,
            }) as unknown as WorkshopPlaceResolveResult
        )
      );
    })
  );
};
export const WorkshopDraftResolver: ResolveFn<PaginatedList<any>> = (route) => {
  const workshopModification = inject(WorkshopModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) throw new Error('requestNumber is required');
  return workshopModification.getDraft(requestNumber);
};
export const loadEnumValuesResolver: ResolveFn<any> = (route) => {
  const enumValueService = inject(EnumValueService);
  const lookupService = inject(RegionService);

  return forkJoin({
    regions:lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
    temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),

  });
};
export const SystemSettingsResolver: ResolveFn<PaginatedList<SystemSettings>> = (route) => {
  const SystemSettings = inject(SystemSettingsService);

  return SystemSettings.loadPaginated();
};
export const CancellationGetPagedResolver: ResolveFn<PagedResult<CancellationDetails>> = (
  route
) => {
  const service = inject(CancellationService);
  const requestNumber = route.paramMap.get('CancellationrequestNumber');
  if (!requestNumber) throw new Error('requestNumber ID is required');

  const req = service
    .getPagedBuilder<CancellationDetails>()
    .selectAll(new CancellationDetails())
    .filter('requestNumber', '=', requestNumber)
    .build();

  return service.executePaged(req);
};
export const CancellationDraftResolver: ResolveFn<PaginatedList<any>> = (route) => {
  const service = inject(CancellationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) throw new Error('requestNumber is required');
  return service.getDraft(requestNumber);
};
