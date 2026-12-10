// import { ModificationPlaceInterceptor } from '@core/interceptors/model-interceptors/gathering/Modification/forms/ModificationPlace.interceptor';
// import { InterceptModel } from 'cast-response';

// const { send, receive } = new ModificationPlaceInterceptor();

// @InterceptModel({ send, receive })
// export class ModificationPlace {
//   // --- Permanent venue (IDs) ---
//   declare fkRegionId?: number | null;
//   declare fkCityId?: number | null;
//   declare fkLocationCategoryId?: number | null;
//   declare fkLocationId?: number | null;

//   declare eventVenueSpace?: number | null;
//   declare amountOfRentedSpace?: number | null;
//   declare amountOfRentedArea: number | null;

//   // --- Halls ---
//   declare HallIds?: number[] | null;
//   // حقل واحد للحجز الحالي في الـ UI
//   declare halls?: number | null;
//   declare hallIdToAdd?: [] | null;

//   // --- Temporary venue (text fields) ---
//   declare region?: string | null;
//   declare city?: string | null;
//   declare neighborhood?: string | null;
//   declare street?: string | null;
//   declare locationDescription?: string | null;
//   declare LocationLink?: string | null;

//   // --- Misc ---
//   declare numberRegions?: number | null;

//   declare cityAr?: string | null;
//   declare cityEn?: string | null;
//   declare hostPlaceAr?: string | null;
//   declare hostPlaceEn?: string | null;

//   // --- Backend document fields ---
//   declare workplanDocId?: string | null;
//   declare bokkEventLocationDocId?: string | null;
//   declare productOwnershipDocId?: string | null;
//   declare generalEventPlanDocId?: string | null;
//   declare eventLayoutDocId?: string | null;
//   declare isPlacePached?: boolean | null;
//   // ميدانيـن:
//   // 1) الميد في الـ model للـ BE (لو حابب تحتفظ به)
//   declare municipalLicenseDocId?: string | null;
//   // 2) الميد اللي مربوط بالـ formControlName في الـ HTML
//   // declare municipalLicense?: string | null;

//   // --- Location type (UI) ---
//   declare locationType?: { id: number; name: string; isPermanent?: boolean } | null;

//   // ============================================
//   //                 FORM BUILDER
//   // ============================================
//   buildForm() {
//     const {
//       // Permanent IDs / values from model
//       fkRegionId,
//       fkCityId,
//       fkLocationCategoryId,
//       fkLocationId,
//       eventVenueSpace,
//       amountOfRentedSpace,

//       // Halls
//       HallIds,
//       halls,
//       hallIdToAdd,
//       // Temporary texts
//       region,
//       city,
//       neighborhood,
//       street,
//       locationDescription,
//       LocationLink,

//       // Misc
//       numberRegions,
//       cityAr,
//       cityEn,
//       hostPlaceAr,
//       hostPlaceEn,

//       // Documents
//       workplanDocId,
//       bokkEventLocationDocId,
//       productOwnershipDocId,
//       generalEventPlanDocId,
//       eventLayoutDocId,
//       isPlacePached,
//       municipalLicenseDocId,
//       // municipalLicense,

//       // UI
//       locationType,
//     } = this;

//     return {
//       // ====== Permanent (UI) ======
//       // دول مستخدمين في الـ html كـ controlName في genaric-select
//       region: [region ?? null, []],
//       city: [city ?? null, []],

//       // مهم: الاسم هنا لازم يطابق اللي في الـ template: "fkLocationCategoryId"
//       fkLocationCategoryId: [fkLocationCategoryId ?? null, []],

//       numberRegions: [numberRegions ?? null, []],
//       eventVenueSpace: [eventVenueSpace ?? null, []],
//       amountOfRentedSpace: [amountOfRentedSpace ?? null, []],

//       // halls في الـ HTML + HallIds للـ BE
//       halls: [halls ?? null, []],
//       hallIds: [Array.isArray(HallIds) ? HallIds : [], []],
//       hallIdToAdd: [hallIdToAdd, []],
//       // ====== Temporary venue ======
//       neighborhood: [neighborhood ?? null, []],
//       street: [street ?? null, []],
//       locationDescription: [locationDescription ?? null, []],
//       LocationLink: [LocationLink ?? null, []],

//       // ====== Misc ======
//       fkRegionId: [fkRegionId ?? null, []],
//       fkCityId: [fkCityId ?? null, []],
//       fkLocationId: [fkLocationId ?? null, []],
//       cityAr: [cityAr ?? null, []],
//       cityEn: [cityEn ?? null, []],
//       hostPlaceAr: [hostPlaceAr ?? null, []],
//       hostPlaceEn: [hostPlaceEn ?? null, []],

//       // ====== Documents ======
//       workplanDocId: [workplanDocId ?? null, []],
//       productOwnershipDocId: [productOwnershipDocId ?? null, []],
//       bokkEventLocationDocId: [bokkEventLocationDocId ?? null, []],
//       generalEventPlanDocId: [generalEventPlanDocId ?? null, []],
//       eventLayoutDocId: [eventLayoutDocId ?? null, []],
//       isPlacePached: [isPlacePached ?? null, []],
//       // municipalLicense: formControlName في HTML
//       // municipalLicense: [
//       //   municipalLicense ?? municipalLicenseDocId ?? null,
//       //   [],
//       // ],

//       // ====== UI ======
//       locationType: [locationType ?? null, []],
//     };
//   }
// }


import { ModificationPlaceInterceptor } from '@/model-interceptors/gathering/Modification/forms/ModificationPlace.interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new ModificationPlaceInterceptor();

@InterceptModel({ send, receive })
export class ModificationPlace {
  // ===== Backend-only fields (match C#) =====
  declare fkRegionId?: number | null;
  declare fkCityId?: number | null;
  declare fkLocationCategoryId?: number | null;
  declare fkLocationId?: number | null;

  declare amountOfRentedArea?: number | null;
  declare numberRegions?: number | null;
  declare isPlacePached?: boolean | null;
  declare hallIds?: number[] | null;
  declare halls?: number | null;
  declare hallIdToAdd?: [] | null;
  // ============================================
  //                 FORM BUILDER
  // ============================================
  buildForm() {
    const {
      fkRegionId,
      fkCityId,
      fkLocationCategoryId,
      fkLocationId,
      amountOfRentedArea,
      numberRegions,
      hallIds,

      isPlacePached
    } = this;

    return {
      // IDs
      fkRegionId: [fkRegionId ?? null, []],
      fkCityId: [fkCityId ?? null, []],
      fkLocationCategoryId: [fkLocationCategoryId ?? null, []],
      fkLocationId: [fkLocationId ?? null, []],

      // Values
      amountOfRentedArea: [amountOfRentedArea ?? null, []],
      numberRegions: [numberRegions ?? null, []],

      // Backend expects HallIds
      hallIds: [Array.isArray(hallIds) ? hallIds : [], []],
      // UI-only control used by the hall dropdown selector
      hallIdToAdd: [null, []],
      isPlacePached: [isPlacePached ?? null, []],
    };
  }
}
