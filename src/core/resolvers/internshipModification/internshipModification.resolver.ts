import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { CancellationDetails } from '@shared/models/features/internship/Cancellation/forms/Cancellation-details';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { EMPTY, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { InternshipPlaceResolveResult } from './internship-place-resolve.model';
import { InternshipModificationDetails } from '@shared/models/features/internship/Modification/internshipModification-details';
import { Internship } from '@shared/models/features/internship/internship';
import { InternshipDetails } from '@shared/models/features/internship/internship-details';
import { InternshipModificationService } from '@core/services/internship/Modification/internship-modification.service';
import { InternshipService } from '@core/services/internship/internship.service';
import { CancellationService } from '@core/services/internship/Cancellation/cancellation.service';

export const InternshipModificationGetPagedResolver: ResolveFn<
  PagedResult<InternshipModificationDetails>
> = (route) => {
  const service = inject(InternshipModificationService);
  const id = route.paramMap.get('internshipModificationId');
  if (!id) throw new Error('InternshipModification ID is required');

  const req = service
    .getPagedBuilder<InternshipModificationDetails>()
    .selectAll(new InternshipModificationDetails())
    .filter('id', '=', id)
    .include('InternshipModificationHalls', ['FKHallId', 'FKInternshipModificationId'])
    .build();

  return service.executePaged(req);
};

export const internshipGetPagedResolver: ResolveFn<PagedResult<Internship>> = (route) => {
  const service = inject(InternshipService);
  const id = route.paramMap.get('requestNumber');
  var m = new InternshipDetails();
  if (!id) throw new Error('InternshipModification ID is required');
  const req = service
    .getPagedBuilder<InternshipDetails>()
    .selectAll(m)
    .filter('requestNumber', '=', id)
    .include(`${m.halls}`, ['fkHallId'])
    .include('Service', ['nameAr', 'name', 'id'])
    .include('Lookup', ['lookupAr', 'lookupEn'])
    .include('Category', ['nameAr', 'nameEn'])
    .include('Location', ['NameAr', 'NameEn'])
    .include('Region', ['lookupAr', 'lookupEn'])
    .include('City', ['SubLookupAr', 'SubLookupEn']).build();

  return service.executePaged(req);
};

export const internshipPlaceResolver: ResolveFn<InternshipPlaceResolveResult> = (route) => {
  const enumValueService = inject(EnumValueService);
  const lookupService = inject(RegionService);
  const internshipService = inject(InternshipService);
  const internshipModificationService = inject(InternshipModificationService);
  const router = inject(Router);

  const internshipRequestNumber = route.paramMap.get('requestNumber'); // الـ Internship الأساسي (by requestNumber)
  const modificationRequestNumber = route.paramMap.get('internshipModificationRequestNumber'); // التعديل (إن وجد)

  console.log('[internshipPlaceResolver] Route params:', { internshipRequestNumber, modificationRequestNumber });

  if (!internshipRequestNumber && !modificationRequestNumber) {
    throw new Error('Route must contain either "requestNumber" or "internshipModificationRequestNumber".');
  }

  // ---------- Base Lookups (لا تعتمد على الـ internship) ----------
  const baseLookups$ = forkJoin({
    regions: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
    temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),
  });

  // ---------- Helper: تحميل الـ Internship الأساسي by Request Number ----------
  const loadBaseInternshipByRequestNumber$ = (requestNumber: string) => {
    const w = new InternshipDetails();

    const req = internshipService
      .getPagedBuilder<InternshipDetails>()
      .selectAll(w)
      .filter('requestNumber', '=', requestNumber)
      .include(`Halls`, ['fkHallId'])
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
      .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .build();

    return internshipService.executePaged(req).pipe(
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      }),
      tap(result => console.log('[internshipPlaceResolver] Loaded base internship by requestNumber:', result?.id))
    );
  };

  // ---------- Helper: تحميل الـ Internship الأساسي by ID ----------
  const loadBaseInternshipById$ = (id: number) => {
    const w = new InternshipDetails();

    const req = internshipService
      .getPagedBuilder<InternshipDetails>()
      .selectAll(w)
      .filter('id', '=', id.toString())
      .include(`Halls`, ['fkHallId'])
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
      .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .build();

    return internshipService.executePaged(req).pipe(
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      }),
      tap(result => console.log('[internshipPlaceResolver] Loaded base internship by ID:', result?.id))
    );
  };

  // ============ حالة UPDATE (فيها InternshipModification + BaseInternship) ============
  if (modificationRequestNumber) {
    console.log('[internshipPlaceResolver] UPDATE mode - loading modification:', modificationRequestNumber);

    const internshipModificationDetails = new InternshipModificationDetails();

    // helpers
    const safeCities$ = (regionId?: number | null) =>
      regionId && regionId > 0 ? lookupService.getSubLookupByLookupId(regionId) : of([]);

    const safeCapabilities$ = (cityId?: number | null) =>
      cityId && cityId > 0 ? lookupService.getCapabilitiesHeadquarters(cityId) : of([]);

    const safeHalls$ = (locationId?: number | null) =>
      locationId && locationId > 0 ? lookupService.getHalls(locationId) : of([]);

    const req = internshipModificationService
      .getPagedBuilder<InternshipModificationDetails>()
      .selectAll(internshipModificationDetails)
      .filter('requestNumber', '=', modificationRequestNumber)
      .include('InternshipModificationHalls', ['FKHallId', 'FKInternshipModificationId'])
      .build();

    return internshipModificationService.executePaged(req).pipe(
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      }),
      tap(modDetails => console.log('[internshipPlaceResolver] Loaded modification details:', modDetails?.id)),
      switchMap((modDetails: InternshipModificationDetails | null) => {
        if (!modDetails) {
          console.error('[internshipPlaceResolver] Modification not found');
          router.navigate(['/internship/not-found']);
          return EMPTY;
        }

        // Determine the parent internship ID
        // Try multiple sources for the base internship ID
        const parentId = modDetails.meetingRequestModificationGeneralDataModel?.fkParentId
          ?? modDetails.fkParentId
          ?? modDetails.fkInternshipId;

        console.log('[internshipPlaceResolver] Parent internship ID:', parentId);

        // Load base internship by ID (more reliable than by request number in update mode)
        const baseInternship$ = parentId
          ? loadBaseInternshipById$(parentId as number)
          : (internshipRequestNumber
            ? loadBaseInternshipByRequestNumber$(internshipRequestNumber)
            : of(null));

        return forkJoin({
          base: baseLookups$,
          baseInternship: baseInternship$,
          modificationDetails: of(modDetails)
        }).pipe(
          switchMap(({ base, baseInternship, modificationDetails }) => {
            // Determine which source to use for location data
            const isDraft = route.routeConfig?.path?.includes('draft') ?? false;

            let isPlaceChanged = false;
            let isDateChanged = false;

            if (isDraft) {
              isPlaceChanged = modificationDetails.meetingRequestModificationGeneralDataModel?.isPlaceChanged ?? false;
              isDateChanged = modificationDetails.meetingRequestModificationGeneralDataModel?.isDateChanged ?? false;
            } else {
              isPlaceChanged = modificationDetails.isPlaceChanged ?? false;
              isDateChanged = modificationDetails.isDateChanged ?? false;
            }

            console.log('[internshipPlaceResolver] Flags:', { isDraft, isPlaceChanged, isDateChanged });

            // Choose source for location lookups
            // If place was changed, use modification details; otherwise use base internship
            let placeSrc: any;
            if (isPlaceChanged) {
              // Use modification data for lookups
              placeSrc = modificationDetails;
            } else if (baseInternship) {
              // Use base internship for lookups
              placeSrc = baseInternship;
            } else {
              // Fallback to modification details
              placeSrc = modificationDetails;
            }

            console.log('[internshipPlaceResolver] Using place source:', {
              fkRegionId: placeSrc?.fkRegionId,
              fkCityId: placeSrc?.fkCityId,
              fkLocationId: placeSrc?.fkLocationId
            });

            return forkJoin({
              base: of(base),
              baseInternship: of(baseInternship),
              modificationDetails: of(modificationDetails),
              cities: safeCities$(placeSrc?.fkRegionId),
              capabilitiesHeadquarters: safeCapabilities$(placeSrc?.fkCityId),
              halls: safeHalls$(placeSrc?.fkLocationId),
            });
          }),
          map((all) => {
            const result: InternshipPlaceResolveResult = {
              baseInternshipDetails: all.baseInternship,
              internshipModificationDetails: all.modificationDetails,

              regions: all.base.regions,
              permenantPlace: all.base.permenantPlace,
              temporaryPlace: all.base.temporaryPlace,

              cities: all.cities,
              capabilitiesHeadquarters: all.capabilitiesHeadquarters,
              halls: all.halls,
            };
            console.log('[internshipPlaceResolver] Returning result:', {
              hasBaseInternship: !!result.baseInternshipDetails,
              hasModificationDetails: !!result.internshipModificationDetails,
              citiesCount: result.cities?.length,
              hallsCount: result.halls?.length
            });
            return result;
          })
        );
      })
    );
  }

  // ============ حالة CREATE (لا يوجد تعديل، فقط BaseInternship) ============
  if (!internshipRequestNumber) {
    router.navigate(['/internship/not-found']);
    return EMPTY;
  }

  console.log('[internshipPlaceResolver] CREATE mode - loading base internship:', internshipRequestNumber);

  return loadBaseInternshipByRequestNumber$(internshipRequestNumber).pipe(
    switchMap((details: InternshipDetails | null) => {
      if (!details) {
        console.error('[internshipPlaceResolver] Base internship not found');
        router.navigate(['/internship/not-found']);
        return EMPTY;
      }

      return forkJoin({
        base: baseLookups$,
        cities: lookupService.getSubLookupByLookupId(details.fkRegionId ?? 0),
        capabilitiesHeadquarters: lookupService.getCapabilitiesHeadquarters(details.fkCityId ?? 0),
        halls: lookupService.getHalls(details.fkLocationId ?? 0),
      }).pipe(
        map((all) => {
          const result: InternshipPlaceResolveResult = {
            baseInternshipDetails: details,
            internshipModificationDetails: undefined,

            regions: all.base.regions,
            permenantPlace: all.base.permenantPlace,
            temporaryPlace: all.base.temporaryPlace,

            cities: all.cities,
            capabilitiesHeadquarters: all.capabilitiesHeadquarters,
            halls: all.halls,
          };
          console.log('[internshipPlaceResolver] CREATE result:', {
            baseInternshipId: result.baseInternshipDetails?.id,
            citiesCount: result.cities?.length,
            hallsCount: result.halls?.length
          });
          return result;
        })
      );
    })
  );
};

export const InternshipDraftResolver: ResolveFn<PaginatedList<any>> = (route) => {
  const internshipModification = inject(InternshipModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) throw new Error('requestNumber is required');
  return internshipModification.getDraft(requestNumber);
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

export const internshipModificationDraftResolver: ResolveFn<InternshipPlaceResolveResult> = (route) => {
  const enumValueService = inject(EnumValueService);
  const lookupService = inject(RegionService);
  const internshipModificationService = inject(InternshipModificationService);
  const internshipService = inject(InternshipService);
  const router = inject(Router);

  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) throw new Error('requestNumber is required');

  console.log('[internshipModificationDraftResolver] Loading draft:', requestNumber);

  const baseLookups$ = forkJoin({
    regions: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
    temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),
  });

  // Helper to load base internship by ID
  const loadBaseInternshipById$ = (id: number) => {
    const w = new InternshipDetails();

    const req = internshipService
      .getPagedBuilder<InternshipDetails>()
      .selectAll(w)
      .filter('id', '=', id.toString())
      .include(`Halls`, ['fkHallId'])
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
      .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .build();

    return internshipService.executePaged(req).pipe(
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      })
    );
  };

  return internshipModificationService.getDraft(requestNumber).pipe(
    map((resp: any) => {
      const paged = resp.data ?? resp;
      return (paged.items?.[0] ?? paged) as InternshipModificationDetails;
    }),
    tap(modDetails => console.log('[internshipModificationDraftResolver] Draft loaded:', modDetails?.id)),
    switchMap((modDetails: InternshipModificationDetails | null) => {
      if (!modDetails) {
        console.error('[internshipModificationDraftResolver] Draft not found');
        router.navigate(['/internship/not-found']);
        return EMPTY;
      }

      // Try to load the base internship
      const parentId = modDetails.meetingRequestModificationGeneralDataModel?.fkParentId
        ?? modDetails.fkParentId
        ?? modDetails.fkInternshipId;

      const baseInternship$ = parentId ? loadBaseInternshipById$(parentId as number) : of(null);

      const safeCities$ = (regionId?: number | null) =>
        regionId && regionId > 0 ? lookupService.getSubLookupByLookupId(regionId) : of([]);
      const safeCapabilities$ = (cityId?: number | null) =>
        cityId && cityId > 0 ? lookupService.getCapabilitiesHeadquarters(cityId) : of([]);
      const safeHalls$ = (locationId?: number | null) =>
        locationId && locationId > 0 ? lookupService.getHalls(locationId) : of([]);

      return forkJoin({
        base: baseLookups$,
        baseInternship: baseInternship$,
        modDetails: of(modDetails)
      }).pipe(
        switchMap(({ base, baseInternship, modDetails }) => {
          // Determine source for lookups
          const isPlaceChanged = modDetails.meetingRequestModificationGeneralDataModel?.isPlaceChanged ?? false;

          let placeSrc: any;
          if (isPlaceChanged) {
            // Use modification place data
            const placeModel = modDetails.meetingRequestModificationPlaceModel
              || modDetails.MeetingRequestModificationPlaceModel;
            placeSrc = placeModel || modDetails;
          } else if (baseInternship) {
            placeSrc = baseInternship;
          } else {
            placeSrc = modDetails;
          }

          return forkJoin({
            base: of(base),
            baseInternship: of(baseInternship),
            modDetails: of(modDetails),
            cities: safeCities$(placeSrc?.fkRegionId),
            capabilitiesHeadquarters: safeCapabilities$(placeSrc?.fkCityId),
            halls: safeHalls$(placeSrc?.fkLocationId),
          });
        }),
        map((all) => {
          const result: InternshipPlaceResolveResult = {
            baseInternshipDetails: all.baseInternship,
            internshipModificationDetails: all.modDetails,
            regions: all.base.regions,
            permenantPlace: all.base.permenantPlace,
            temporaryPlace: all.base.temporaryPlace,
            cities: all.cities,
            capabilitiesHeadquarters: all.capabilitiesHeadquarters,
            halls: all.halls,
          };
          console.log('[internshipModificationDraftResolver] Result:', {
            hasBaseInternship: !!result.baseInternshipDetails,
            hasModificationDetails: !!result.internshipModificationDetails
          });
          return result;
        })
      );
    })
  );
};
