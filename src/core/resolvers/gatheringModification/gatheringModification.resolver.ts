import { Gathering } from '@/models/features/gathering/gathering';
import { SystemSettingsService } from '@/services/SystemSettings/system-settings.service';
import { GatheringModificationService } from '@/services/gathering/Modification/gathering-modification.service';
import { GatheringService } from '@/services/gathering/gathering.service';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { GatheringModificationDetails } from '@shared/models/features/gathering/Modification/gatheringModification-details';
import { GatheringModification } from '@shared/models/features/gathering/Modification/gatheringModification';
import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';
import { CancellationService } from '@/services/gathering/Cancellation/cancellation.service';
import { CancellationDetails } from '@shared/models/features/gathering/Cancellation/forms/Cancellation-details';
import { EnumValueService } from '@/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@/enums/main-enum';
import { EMPTY, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { RegionService } from '@/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@/enums/lookup-type-enum';
import { GatheringPlaceResolveResult } from './gathering-place-resolve.model';

export const gatheringModificationGetPagedResolver: ResolveFn<
  PagedResult<GatheringModificationDetails>
> = (route) => {
  const service = inject(GatheringModificationService);
  const id = route.paramMap.get('gatheringModificationId');
  if (!id) throw new Error('GatheringModification ID is required');

  const req = service
    .getPagedBuilder<GatheringModificationDetails>()
    .selectAll(new GatheringModificationDetails())
    .filter('id', '=', id)
    .include('GatheringModificationHalls', ['FKHallId', 'FKGatheringModificationId'])
    .build();

  return service.executePaged(req);
};
export const gatheringGetPagedResolver: ResolveFn<PagedResult<Gathering>> = (route) => {
  const service = inject(GatheringService);
  const id = route.paramMap.get('requestNumber');
  var m = new GatheringDetails();
  if (!id) throw new Error('GatheringModification ID is required');
  const req = service
    .getPagedBuilder<GatheringDetails>()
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

export const gatheringPlaceResolver: ResolveFn<GatheringPlaceResolveResult> = (route) => {
  const enumValueService = inject(EnumValueService);
  const lookupService = inject(RegionService);
  const gatheringService = inject(GatheringService);
  const gatheringModificationService = inject(GatheringModificationService);
  const router = inject(Router);

  const gatheringId = route.paramMap.get('requestNumber'); // الـ Gathering الأساسي
  const modificationId = route.paramMap.get('gatheringModificationRequestNumber'); // التعديل (إن وجد)

  if (!gatheringId && !modificationId) {
    throw new Error('Route must contain either "id" or "gatheringModificationId".');
  }

  // ---------- Base Lookups (لا تعتمد على الـ gathering) ----------
  const baseLookups$ = forkJoin({
    regions: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
    temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),
  });

  // ---------- Helper: تحميل الـ Gathering الأساسي ----------
  const loadBaseGathering$ = (id: string) => {
    const w = new GatheringDetails();

    const req = gatheringService
      .getPagedBuilder<GatheringDetails>()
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

    return gatheringService.executePaged(req).pipe(
      tap((resp) => {
      }),
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      })
    );
  };

  // ============ حالة UPDATE (فيها GatheringModification + BaseGathering) ============
  if (modificationId) {
    const m = new GatheringModificationDetails();
// helpers (يفضل فوق داخل resolver)
const safeCities$ = (regionId?: number | null) =>
  regionId && regionId > 0 ? lookupService.getSubLookupByLookupId(regionId) : of([]);

const safeCapabilities$ = (cityId?: number | null) =>
  cityId && cityId > 0 ? lookupService.getCapabilitiesHeadquarters(cityId) : of([]);

const safeHalls$ = (locationId?: number | null) =>
  locationId && locationId > 0 ? lookupService.getHalls(locationId) : of([]);
    const req = gatheringModificationService
      .getPagedBuilder<GatheringModificationDetails>()
      .selectAll(m)
      .filter('requestNumber', '=', modificationId)
      .include('GatheringModificationHalls', ['FKHallId', 'FKGatheringModificationId'])
      .build();

    return gatheringModificationService.executePaged(req).pipe(
      tap((resp) => {
        console.log('Modification resolver -> id:', modificationId, 'raw result:', resp);
      }),
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      }),
      switchMap((modDetails: GatheringModificationDetails | null) => {
        if (!modDetails) {
          router.navigate(['/gatherings/not-found']);
          return EMPTY;
        }

        // نحمّل الـ base gathering باستخدام gatheringId من الـ route
        const baseGathering$ = gatheringId ? loadBaseGathering$(gatheringId) : of(null);

return forkJoin({
  base: baseLookups$,
  baseGathering: baseGathering$,
}).pipe(
  switchMap(({ base, baseGathering }) => {
    // ✅ هنا نفس شرطك بتاع component
    const placeSrc =
      !modDetails.isPlaceChanged && baseGathering ? baseGathering : modDetails;

    return forkJoin({
      base: of(base),
      baseGathering: of(baseGathering),
      cities: safeCities$(placeSrc.fkRegionId),
      capabilitiesHeadquarters: safeCapabilities$(placeSrc.fkCityId),
      halls: safeHalls$(placeSrc.fkLocationId),
    });
  }),
  map((all) => ({
    baseGatheringDetails: all.baseGathering,
    gatheringModificationDetails: modDetails,

    regions: all.base.regions,
    permenantPlace: all.base.permenantPlace,
    temporaryPlace: all.base.temporaryPlace,

    cities: all.cities,
    capabilitiesHeadquarters: all.capabilitiesHeadquarters,
    halls: all.halls,
  }) as GatheringPlaceResolveResult)
);

      })
    );
  }

  // ============ حالة CREATE (لا يوجد تعديل، فقط BaseGathering) ============
  if (!gatheringId) {
    // احتياطي لو المسار create ما فيهوش id (يفضل ما يحصلش)
    router.navigate(['/gatherings/not-found']);
    return EMPTY;
  }

  return loadBaseGathering$(gatheringId).pipe(
    switchMap((details: GatheringDetails | null) => {
      if (!details) {
        router.navigate(['/gatherings/not-found']);
        return EMPTY;
      }

      return forkJoin({
        base: baseLookups$,
        // في create هنستخدم بيانات الـ Gathering الأساسي في lookups
        cities: lookupService.getSubLookupByLookupId(details.fkRegionId ?? 0),
        capabilitiesHeadquarters: lookupService.getCapabilitiesHeadquarters(details.fkCityId ?? 0),
        halls: lookupService.getHalls(details.fkLocationId ?? 0),
      }).pipe(
        map(
          (all) =>
            ({
              baseGatheringDetails: details,
              gatheringModificationDetails: null,

              regions: all.base.regions,
              permenantPlace: all.base.permenantPlace,
              temporaryPlace: all.base.temporaryPlace,

              cities: all.cities,
              capabilitiesHeadquarters: all.capabilitiesHeadquarters,
              halls: all.halls,
            }) as unknown as GatheringPlaceResolveResult
        )
      );
    })
  );
};
export const GatheringDraftResolver: ResolveFn<PaginatedList<any>> = (route) => {
  const gatheringModification = inject(GatheringModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) throw new Error('requestNumber is required');
  return gatheringModification.getDraft(requestNumber);
};
// export const loadEnumValuesResolver: ResolveFn<any> = (route) => {
//   const enumValueService = inject(EnumValueService);
//   const lookupService = inject(RegionService);

//   return forkJoin({
//     regions:lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
//     permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
//     temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),

//   });
// };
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
