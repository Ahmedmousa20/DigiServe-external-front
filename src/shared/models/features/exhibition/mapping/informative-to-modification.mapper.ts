import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';

export function mapInformativeToModification(
  source: Informative,
  target: InformativeModification
): InformativeModification {
  if (!source || !target) return target;

  // 🔹 Root-level mapping ONLY
  target.informativeId = source.id ?? 0;
  target.nameAr = source.informativeMainData.nameAr;
  target.nameEn = source.informativeMainData.nameEn;
  target.serviceNameAr = source.informativeMainData.service?.nameAr ?? '';
  target.serviceNameEn = source.informativeMainData.service?.name ?? '';
  target.fkServiceId = source.informativeMainData.service?.id ?? 0;
  target.fkServiceId = source?.informativeMainData.fkServiceId ?? 0;
  target.fkServiceId = source?.informativeMainData.fkServiceId ?? 0;
  target.service = source?.informativeMainData.service;
  target.informativePlaceModel.halls = source.informativePlace.halls
  Object.assign(target.informativeDateModel, source.informativeDate ?? {});
  Object.assign(target.informativePlaceModel, source.informativePlace ?? {});

  //  // ❗ DO NOT MAP nested objects here
  //   informativeDateModel → will be filled via form.patchValue()
  //   informativePlaceModel → filled via form.patchValue()
  return target;
}
