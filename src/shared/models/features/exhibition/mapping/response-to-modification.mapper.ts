import { InformativeModification } from '../informative-modification/informative-modification';
import { InformativeDateModel } from '../informative-modification/informative-date-model';
import { InformativePlaceModel } from '../informative-modification/informative-place-model';

export function mapModificationResponse(apiData: any): InformativeModification {
  const target = new InformativeModification();
  const src = apiData.informativeModificationModel;
  target.id = src.id;
  target.nameAr = src.nameAr;
  target.nameEn = src.nameEn;
  target.serviceNameAr = src.serviceNameAr;
  target.serviceNameEn = src.serviceNameEn;
  target.fkServiceId = src.fkServiceId;
  target.requestNumber = src.requestNumber;
  // target.isDateChanged = src.isDateChanged;
  // target.isPlaceChanged = src.isPlaceChanged;

  Object.assign(target.informativeDateModel, src.informativeDateModel ?? {});
  Object.assign(target.informativePlaceModel, src.informativePlaceModel ?? {});
  return target;
}
