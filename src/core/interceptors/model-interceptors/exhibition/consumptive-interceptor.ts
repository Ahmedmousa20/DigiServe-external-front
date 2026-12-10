import { normalizeConsumptiveProductTypes } from '@core/utils/consumptive-product-types';
import { BaseDynamicInterceptor } from '@core/contracts/base-dynamic-interceptor';
import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ModelInterceptorContract } from 'cast-response';

export class ConsumptiveInterceptor implements ModelInterceptorContract<Consumptive> {
  receive(data: any): Consumptive {
    let model = new Consumptive();

    if (!data) return model;
    model = { ...data };

    // top-level fields
    // model.id = data.id;
    // model.informativeDate.timeFrom = timeOnlyToDate(data.informativeDate.timeFrom);
    // model.informativeDate.timeTo = timeOnlyToDate(data.informativeDate.timeTo);
    return model;
  }

  send(model: Partial<Consumptive>): Partial<Consumptive> {
    const payload: Partial<Consumptive> & Record<string, any> = { ...model } as Consumptive;
    if (payload.consumptiveDate)
      payload.consumptiveDate.timeFrom = dateToTimeOnlyString(
        model.consumptiveDate?.timeFrom as Date | null
      ) as any;

    debugger;
    if (payload.consumptiveDate)
      payload.consumptiveDate.timeTo = dateToTimeOnlyString(
        model.consumptiveDate?.timeTo as Date | null
      ) as any;
    if (payload.consumptiveDate?.issueDateGregorian) {
      const formattedIssueDate = formatDateToISO(
        payload.consumptiveDate.issueDateGregorian as unknown as Date
      );
      payload.consumptiveDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.consumptiveDate?.dueDateGregorian) {
      const formattedDueDate = formatDateToISO(
        payload.consumptiveDate.dueDateGregorian as unknown as Date
      );
      payload.consumptiveDate.dueDateGregorian = formattedDueDate as any;
    }

    if (payload.consumptiveAttendance) {
      payload.consumptiveAttendance.paymentValue = String(
        payload.consumptiveAttendance.paymentValue
      );
    }
    if (payload.consumptiveAttendance?.consumptiveTargetGroups) {
      const hasOther = payload.consumptiveAttendance.consumptiveTargetGroups.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.consumptiveAttendance.consumptiveTargetGroups;
      } else {
        payload.consumptiveAttendance.consumptiveTargetGroups =
          payload.consumptiveAttendance.consumptiveTargetGroups.map((item: any) => ({
            fkTargetGroup: item.id,
          }));
      }
    }
    if (payload.consumptiveAttendance?.consumptivePaymentMethods) {
      const hasOther = payload.consumptiveAttendance.consumptivePaymentMethods.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.consumptiveAttendance.consumptivePaymentMethods;
      } else {
        payload.consumptiveAttendance.consumptivePaymentMethods =
          payload.consumptiveAttendance.consumptivePaymentMethods.map((item: any) => ({
            fkPaymentMethod: item.id,
          }));
      }
    }

    const participants = payload.consumptiveParticipantsData;
    if (participants) {
      const products = participants.consumptiveProduct;
      if (Array.isArray(products)) {
        participants.consumptiveProduct = normalizeConsumptiveProductTypes(products);
      } else if (products != null) {
        delete participants.consumptiveProduct;
      }
    }

    if (payload.consumptivePlace) {
      payload.consumptivePlace.halls = payload.consumptivePlace.halls?.map((item: any) => ({
        fkHallId: item.id,
      }));
    }

    if (payload.consumptiveClassificationAndTitle) {
      payload.consumptiveClassificationAndTitle.consumptiveMediaCoverageLevels =
        payload.consumptiveClassificationAndTitle.consumptiveMediaCoverageLevels?.map(
          (item: any) => ({
            fkMediaCoverageLevel: item.id,
          })
        );
    }
    if (payload.consumptiveAttendance?.consumptiveAttendanceType) {
      payload.consumptiveAttendance.consumptiveAttendanceType =
        payload.consumptiveAttendance.consumptiveAttendanceType?.map((item: any) => ({
          fkAttendanceType: item.id,
        }));
    }

    // if (payload.consumptiveParticipantsData) {
    //   payload.consumptiveParticipantsData.consumptiveTargetEntities =
    //     payload.consumptiveParticipantsData.consumptiveTargetEntities?.map((item: any) => ({
    //       fkTargetEntity: item.id,
    //     }));
    // }

    if (
      payload.consumptiveDate?.consumptiveDates &&
      payload.consumptiveDate?.consumptiveDates.length > 0
    ) {
      delete payload.consumptiveDate.issueDateGregorian;
      delete payload.consumptiveDate.dueDateGregorian;
      delete payload.consumptiveDate.issueDateHijri;
      delete payload.consumptiveDate.dueDateHijri;
    }

    if (payload.consumptiveParticipantsData?.consumptiveTargetEntities) {
      debugger;
      const hasOther = payload.consumptiveParticipantsData.consumptiveTargetEntities.some(
        (item: any) => item.fkTargetEntity === 'other' || item.id === 'other'
      );
      if (hasOther) {
        delete payload.consumptiveParticipantsData.consumptiveTargetEntities;
      } else {
        payload.consumptiveParticipantsData.consumptiveTargetEntities =
          payload.consumptiveParticipantsData.consumptiveTargetEntities?.map((item: any) => ({
            fkTargetEntity: item.id,
          }));
      }
    }

    delete payload['$$__service_name__$$'];
    delete payload.consumptiveOwnerAndStaff?.mangersData;
    delete payload?.informativeManagerModalDataModel;
    delete payload.consumptiveClassificationAndTitle?.service;
    delete payload.consumptiveClassificationAndTitle?.localEventDateGregorian;
    delete payload.consumptiveClassificationAndTitle?.localEventDateHijri;
    delete payload.consumptiveClassificationAndTitle?.localVersionNumber;
    delete payload.consumptiveClassificationAndTitle?.fkcountryId;
    delete payload.consumptiveClassificationAndTitle?.fkcityId;
    delete payload?.consumptiveDate?.filesResetOnce;
    delete payload?.consumptiveDate?.issueDateGregorianForConsumptiveDates;
    delete payload?.consumptiveDate?.dueDateGregorianForConsumptiveDates;
    delete payload?.consumptiveDate?.issueDateHijriForConsumptiveDates;
    delete payload?.consumptiveDate?.dueDateHijriForConsumptiveDates;
    delete payload?.consumptiveDate?.disabledConsumptiveDates;
    return payload;
  }
}
