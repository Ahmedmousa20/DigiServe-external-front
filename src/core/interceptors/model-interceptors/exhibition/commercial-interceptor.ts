import { BaseDynamicInterceptor } from '@core/contracts/base-dynamic-interceptor';
import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ModelInterceptorContract } from 'cast-response';

export class CommercialInterceptor implements ModelInterceptorContract<Commercial> {
  receive(data: any): Commercial {
    let model = new Commercial();
    if (!data) return model;
    model = { ...data };
    return model;
  }

  send(model: Partial<Commercial>): Partial<Commercial> {
    const payload: Partial<Commercial> & Record<string, any> = { ...model } as Commercial;
    if (payload.commercialDate)
      payload.commercialDate.timeFrom = dateToTimeOnlyString(
        model.commercialDate?.timeFrom as Date | null
      ) as any;

    if (payload.commercialDate)
      payload.commercialDate.timeTo = dateToTimeOnlyString(
        model.commercialDate?.timeTo as Date | null
      ) as any;
    if (payload.commercialDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.commercialDate.issueDateGregorian as unknown as Date
      );
      payload.commercialDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.commercialDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.commercialDate.dueDateGregorian as unknown as Date
      );
      payload.commercialDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.commercialAttendance) {
      payload.commercialAttendance.paymentValue = String(payload.commercialAttendance.paymentValue);
    }
    if (payload.commercialAttendance?.commercialTargetGroups) {
      const hasOther = payload.commercialAttendance.commercialTargetGroups.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.commercialAttendance.commercialTargetGroups;
      } else {
        payload.commercialAttendance.commercialTargetGroups =
          payload.commercialAttendance.commercialTargetGroups.map((item: any) => ({
            fkTargetGroup: item.id,
          }));
      }
    }

    if (payload.commercialPlace) {
      payload.commercialPlace.halls = payload.commercialPlace.halls?.map((item: any) => ({
        fkHallId: item.id,
      }));
    }

    if (payload.commercialClassificationAndTitle) {
      payload.commercialClassificationAndTitle.commercialMediaCoverageLevels =
        payload.commercialClassificationAndTitle.commercialMediaCoverageLevels?.map(
          (item: any) => ({
            fkMediaCoverageLevel: item.id,
          })
        );
    }

    if (payload.commercialParticipantsData?.commercialTargetEntities) {
      const hasOther = payload.commercialParticipantsData.commercialTargetEntities.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.commercialParticipantsData.commercialTargetEntities;
      } else {
        payload.commercialParticipantsData.commercialTargetEntities =
          payload.commercialParticipantsData.commercialTargetEntities?.map((item: any) => ({
            fkTargetEntity: item.id,
          }));
      }
    }

    delete payload['$$__service_name__$$'];
    delete payload.informativeManagerModalDataModel;
    delete payload.commercialOwnerAndStaff?.mangersData;
    delete payload.commercialClassificationAndTitle?.service;
    delete payload.commercialClassificationAndTitle?.internationalEventDateGregorian;
    delete payload.commercialClassificationAndTitle?.internationalEventDateHijri;
    delete payload.commercialClassificationAndTitle?.internationalVersionNumber;
    delete payload.commercialClassificationAndTitle?.localEventDateGregorian;
    delete payload.commercialClassificationAndTitle?.localEventDateHijri;
    delete payload.commercialClassificationAndTitle?.localVersionNumber;
    delete payload.commercialClassificationAndTitle?.fkcountryId;
    delete payload.commercialClassificationAndTitle?.fkcityId;
    delete payload?.commercialDate?.filesResetOnce;

    return payload;
  }
}
