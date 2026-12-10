import { normalizeConsumptiveProductTypes } from '@core/utils/consumptive-product-types';
import { BaseDynamicInterceptor } from '@core/contracts/base-dynamic-interceptor';
import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { AccompanyingConsumptive } from '@shared/models/features/summit/accompanying-consumptive/accompanying-consumptive';

export class AccompanyingConsumptiveInterceptor implements ModelInterceptorContract<AccompanyingConsumptive> {
  receive(data: any): AccompanyingConsumptive {
    let model = new AccompanyingConsumptive();

    if (!data) return model;
    model = { ...data };

    // top-level fields
    // model.id = data.id;
    // model.informativeDate.timeFrom = timeOnlyToDate(data.informativeDate.timeFrom);
    // model.informativeDate.timeTo = timeOnlyToDate(data.informativeDate.timeTo);
    return model;
  }

  send(model: Partial<AccompanyingConsumptive>): Partial<AccompanyingConsumptive> {
    const payload: Partial<AccompanyingConsumptive> & Record<string, any> = {
      ...model,
    } as AccompanyingConsumptive;
    if (payload.summitDate)
      payload.summitDate.timeFrom = dateToTimeOnlyString(
        model.summitDate?.timeFrom as Date | null
      ) as any;

    if (payload.summitDate)
      payload.summitDate.timeTo = dateToTimeOnlyString(
        model.summitDate?.timeTo as Date | null
      ) as any;
    if (payload.summitDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.summitDate.issueDateGregorian as unknown as Date
      );
      payload.summitDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.summitDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.summitDate.dueDateGregorian as unknown as Date
      );
      payload.summitDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.summitAttendance) {
      payload.summitAttendance.paymentValue = String(payload.summitAttendance.paymentValue);
    }
    if (payload.summitAttendance?.summitTargetGroups) {
      const hasOther = payload.summitAttendance.summitTargetGroups.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.summitAttendance.summitTargetGroups;
      } else {
        payload.summitAttendance.summitTargetGroups =
          payload.summitAttendance.summitTargetGroups.map((item: any) => ({
            fkTargetGroup: item.id,
          }));
      }
    }

    if (payload.summitPlace) {
      payload.summitPlace.halls = payload.summitPlace.halls?.map((item: any) => ({
        fkHallId: item.id,
      }));
    }

    if (payload.summitClassificationAndTitle) {
      payload.summitClassificationAndTitle.summitMediaCoverageLevels =
        payload.summitClassificationAndTitle.summitMediaCoverageLevels?.map((item: any) => ({
          fkMediaCoverageLevel: item.id,
        }));
    }

    if (payload.accompanyingConsumptiveParticipantsData) {
      payload.accompanyingConsumptiveParticipantsData.summitTargetEntities =
        payload.accompanyingConsumptiveParticipantsData.summitTargetEntities?.map((item: any) =>
          item.id === 'other' || item.id === 'أخرى'
            ? { fkTargetEntity: null }
            : { fkTargetEntity: item.id }
        );
    }

        if (payload.summitSpeakersParticipants) {
      payload.summitSpeakersParticipants.summitParticipatingCountries =
        payload.summitSpeakersParticipants.summitParticipatingCountries?.map((item: any) => ({
          fkCountryId: item.id,
        }));
    }
    // Only added products belong in the request payload.
    const participants = payload.accompanyingConsumptiveParticipantsData;
    if (participants) {
      delete (participants as any).selectedProductType;
      delete (participants as any).otherProductEntry;
      const products = participants.accompanyingConsumptiveProducts;
      if (Array.isArray(products)) {
        participants.accompanyingConsumptiveProducts = normalizeConsumptiveProductTypes(products);
      } else if (products != null) {
        delete participants.accompanyingConsumptiveProducts;
      }
    }

    //  payload.halls = payload.halls?.map((item : any) => ({fkHallId: item.id}));

    delete payload['$$__service_name__$$'];
    delete payload.informativeManagerModalDataModel;
    delete payload.summitOwnerAndStaff?.mangersData;
    delete payload.summitClassificationAndTitle?.service;
    delete payload.summitClassificationAndTitle?.internationalEventDateGregorian;
    delete payload.summitClassificationAndTitle?.internationalEventDateHijri;
    delete payload.summitClassificationAndTitle?.internationalVersionNumber;
    delete payload.summitClassificationAndTitle?.localEventDateGregorian;
    delete payload.summitClassificationAndTitle?.localEventDateHijri;
    delete payload.summitClassificationAndTitle?.localVersionNumber;
    delete payload.summitClassificationAndTitle?.fkcountryId;
    delete payload.summitClassificationAndTitle?.fkcityId;
    delete payload?.summitDate?.filesResetOnce;

    return payload;
  }
}
