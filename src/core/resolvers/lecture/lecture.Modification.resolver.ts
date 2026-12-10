import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';

import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { PagedResult } from '@shared/models/shared/response/getPaged/paged-request';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { EMPTY, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { LectureDetails } from '@shared/models/features/Lecture/lectureDetails';
import { LectureService } from '@core/services/Lecture/lecture.service';
import { LectureModificationService } from '@core/services/Lecture/modification/lecture-modification.service';
import { workshopModificationDetailsInterceptor } from '@core/interceptors/model-interceptors/workshop/Modification/workshopModificationDetailsInterceptor';
import { LectureModificationDetails } from '@shared/models/features/Lecture/modification/lecture.modification.details';
import { Lecture } from '@shared/models/features/Lecture/Lecture';
export interface LecturePlaceResolveResult {
  // في حالة create
  lectureDetails?: LectureDetails | null;

  // في حالة update
  lectureModificationDetails?: workshopModificationDetailsInterceptor;

  // lookup data مشتركة
  regions: LookupTypeModel[];
  permenantPlace: any[];
  temporaryPlace: any[];

  // lookup data معتمدة على region/city/location من الـ details
  cities: LookupTypeModel[];
  capabilitiesHeadquarters: any[];
  halls: any[];
}

export const lectureModificationGetPagedResolver: ResolveFn<
  PagedResult<LectureModificationDetails>
> = (route) => {
  const service = inject(LectureModificationService);
  const id = route.paramMap.get('lectureModificationRequestNumber');
  if (!id) throw new Error('LectureModification ID is required');

  const req = service
    .getPagedBuilder<LectureModificationDetails>()
    .selectAll(new LectureModificationDetails())
    .filter('requestNumber', '=', id)
    .include('LectureModificationHalls', ['FKHallId', 'FKLectureModificationId'])
    .build();

  return service.executePaged(req);
};
export const lectureGetPagedResolver: ResolveFn<PagedResult<Lecture>> = (route) => {
  const service = inject(LectureService);
  const id = route.paramMap.get('requestNumber');
  var m = new LectureDetails();
  if (!id) throw new Error('LectureModification ID is required');
  const req = service
    .getPagedBuilder<LectureDetails>()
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

export const lecturePlaceResolver: ResolveFn<LecturePlaceResolveResult> = (route) => {
  const enumValueService = inject(EnumValueService);
  const lookupService = inject(RegionService);
  const lectureService = inject(LectureService);
  const lectureModificationService = inject(LectureModificationService);
  const router = inject(Router);

  const lectureId = route.paramMap.get('requestNumber'); // الـ Lecture الأساسي
  const modificationId = route.paramMap.get('lectureModificationRequestNumber'); // التعديل (إن وجد)

  if (!lectureId && !modificationId) {
    throw new Error('Route must contain either "id" or "lectureModificationId".');
  }

  // ---------- Base Lookups (لا تعتمد على الـ lecture) ----------
  const baseLookups$ = forkJoin({
    regions: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION),
    permenantPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT),
    temporaryPlace: enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.TEMPORARY),
  });

  // ---------- Helper: تحميل الـ Lecture الأساسي ----------
  const loadBaseLecture$ = (id: string) => {
    const w = new LectureDetails();

    const req = lectureService
      .getPagedBuilder<LectureDetails>()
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

    return lectureService.executePaged(req).pipe(
      tap((resp) => {
      }),
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      })
    );
  };

  // ============ حالة UPDATE (فيها LectureModification + BaseLecture) ============
  if (modificationId) {
    const m = new LectureModificationDetails();
// helpers (يفضل فوق داخل resolver)
const safeCities$ = (regionId?: number | null) =>
  regionId && regionId > 0 ? lookupService.getSubLookupByLookupId(regionId) : of([]);

const safeCapabilities$ = (cityId?: number | null) =>
  cityId && cityId > 0 ? lookupService.getCapabilitiesHeadquarters(cityId) : of([]);

const safeHalls$ = (locationId?: number | null) =>
  locationId && locationId > 0 ? lookupService.getHalls(locationId) : of([]);
    const req = lectureModificationService
      .getPagedBuilder<LectureModificationDetails>()
      .selectAll(m)
      .filter('requestNumber', '=', modificationId)
      .include('LectureModificationHalls', ['FKHallId', 'FKLectureModificationId'])
      .build();

    return lectureModificationService.executePaged(req).pipe(
      tap((resp) => {
        console.log('Modification resolver -> id:', modificationId, 'raw result:', resp);
      }),
      map((resp: any) => {
        const paged = resp.data ?? resp;
        return paged.items?.[0] ?? null;
      }),
      switchMap((modDetails: LectureModificationDetails | null) => {
        if (!modDetails) {
          router.navigate(['/lectures/not-found']);
          return EMPTY;
        }

        // نحمّل الـ base lecture باستخدام lectureId من الـ route
        const baseLecture$ = lectureId ? loadBaseLecture$(lectureId) : of(null);

return forkJoin({
  base: baseLookups$,
  baseLecture: baseLecture$,
}).pipe(
  switchMap(({ base, baseLecture }) => {
    // ✅ هنا نفس شرطك بتاع component
    const placeSrc =
      !modDetails.isPlaceChanged && baseLecture ? baseLecture : modDetails;

    return forkJoin({
      base: of(base),
      baseLecture: of(baseLecture),
      cities: safeCities$(placeSrc.fkRegionId),
      capabilitiesHeadquarters: safeCapabilities$(placeSrc.fkCityId),
      halls: safeHalls$(placeSrc.fkLocationId),
    });
  }),
  map((all) => ({
    baseLectureDetails: all.baseLecture,
    lectureModificationDetails: modDetails,

    regions: all.base.regions,
    permenantPlace: all.base.permenantPlace,
    temporaryPlace: all.base.temporaryPlace,

    cities: all.cities,
    capabilitiesHeadquarters: all.capabilitiesHeadquarters,
    halls: all.halls,
  }) as unknown as LecturePlaceResolveResult)
);

      })
    );
  }

  // ============ حالة CREATE (لا يوجد تعديل، فقط BaseLecture) ============
  if (!lectureId) {
    // احتياطي لو المسار create ما فيهوش id (يفضل ما يحصلش)
    router.navigate(['/lectures/not-found']);
    return EMPTY;
  }

  return loadBaseLecture$(lectureId).pipe(
    switchMap((details: LectureDetails | null) => {
      if (!details) {
        router.navigate(['/lectures/not-found']);
        return EMPTY;
      }

      return forkJoin({
        base: baseLookups$,
        // في create هنستخدم بيانات الـ Lecture الأساسي في lookups
        cities: lookupService.getSubLookupByLookupId(details.fkRegionId ?? 0),
        capabilitiesHeadquarters: lookupService.getCapabilitiesHeadquarters(details.fkCityId ?? 0),
        halls: lookupService.getHalls(details.fkLocationId ?? 0),
      }).pipe(
        map(
          (all) =>
            ({
              baseLectureDetails: details,
              lectureModificationDetails: null,

              regions: all.base.regions,
              permenantPlace: all.base.permenantPlace,
              temporaryPlace: all.base.temporaryPlace,

              cities: all.cities,
              capabilitiesHeadquarters: all.capabilitiesHeadquarters,
              halls: all.halls,
            }) as unknown as LecturePlaceResolveResult
        )
      );
    })
  );
};
export const LectureDraftResolver: ResolveFn<PaginatedList<any>> = (route) => {
  const lectureModification = inject(LectureModificationService);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) throw new Error('requestNumber is required');
  return lectureModification.getDraft(requestNumber);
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
