import { ModificationPlaceInterceptor } from '@core/interceptors/model-interceptors/Internship/Modification/forms/ModificationPlace.interceptor';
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
  declare eventVenueSpace?: number | null;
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
      eventVenueSpace: [this.eventVenueSpace ?? null, []],
      numberRegions: [numberRegions ?? null, []],

      // Backend expects HallIds
      hallIds: [Array.isArray(hallIds) ? hallIds : [], []],
      hallIdToAdd: [null, []],
      isPlacePached: [isPlacePached ?? null, []],
    };
  }
}
