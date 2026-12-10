
import { LectureModificationPlaceInterceptor } from '@core/interceptors/model-interceptors/lecture/modification/forms/lectureModificationPlace.interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureModificationPlaceInterceptor();

@InterceptModel({ send, receive })
export class LectureModificationPlace {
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
      isPlacePached: [isPlacePached ?? null, []],
    };
  }
}
