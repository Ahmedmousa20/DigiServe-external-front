import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ModelInterceptorContract } from 'cast-response';

export class InformativeInterceptor implements ModelInterceptorContract<Informative> {
  receive(data: any): Informative {
    let model = new Informative();

    if (!data) return model;
    model = { ...data };

    // top-level fields
    // model.id = data.id;
    // model.informativeDate.timeFrom = timeOnlyToDate(data.informativeDate.timeFrom);
    // model.informativeDate.timeTo = timeOnlyToDate(data.informativeDate.timeTo);
    return model;
  }

  send(model: Partial<Informative>): Partial<Informative> {
    const payload: Partial<Informative> & Record<string, any> = { ...model } as Informative;
    if (payload.informativeDate)
      payload.informativeDate.timeFrom = dateToTimeOnlyString(
        model.informativeDate?.timeFrom as Date | null
      ) as any;

    if (payload.informativeDate)
      payload.informativeDate.timeTo = dateToTimeOnlyString(
        model.informativeDate?.timeTo as Date | null
      ) as any;
    if (payload.informativeDate?.issueDateGregorian ){
      const formattedIssueDate = formatDateToISO(
        payload.informativeDate.issueDateGregorian as unknown as Date
      );
      payload.informativeDate.issueDateGregorian = formattedIssueDate as any;
    }
    if (payload.informativeDate?.dueDateGregorian ){
      const formattedDueDate = formatDateToISO(
        payload.informativeDate.dueDateGregorian as unknown as Date
      );
      payload.informativeDate.dueDateGregorian = formattedDueDate as any;
    }
    if (payload.informativeAttendance?.informativePaymentMethods) {
      const hasOther = payload.informativeAttendance.informativePaymentMethods.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.informativeAttendance.informativePaymentMethods;
      } else {
        payload.informativeAttendance.informativePaymentMethods =
          payload.informativeAttendance.informativePaymentMethods.map((item: any) => ({
            fkPaymentMethod: item.id,
          }));
      }
    }

    if (payload.informativeAttendance) {
      payload.informativeAttendance.paymentValue = String(
        payload.informativeAttendance.paymentValue
      );
    }
    if (payload.informativeAttendance?.informativeTargetGroups) {
      const hasOther = payload.informativeAttendance.informativeTargetGroups.some(
        (item: any) => item.id === 'other'
      );
      if (hasOther) {
        delete payload.informativeAttendance.informativeTargetGroups;
      } else {
        payload.informativeAttendance.informativeTargetGroups =
          payload.informativeAttendance.informativeTargetGroups.map((item: any) => ({
            fkTargetGroup: item.id,
          }));
      }
    }

    if (payload.informativePlace) {
      payload.informativePlace.halls = payload.informativePlace.halls?.map((item: any) => ({
        fkHallId: item.id,
      }));
    }

    if (payload.informativeMainData) {
      payload.informativeMainData.informativeMediaCoverageLevels =
        payload.informativeMainData.informativeMediaCoverageLevels?.map((item: any) => ({
          fkMediaCoverageLevel: item.id,
        }));
    }

    //  payload.halls = payload.halls?.map((item : any) => ({fkHallId: item.id}));

    delete payload['$$__service_name__$$'];
    delete payload.informativeManagerModalDataModel;
    delete payload.informativeEventManager?.mangersData;
    delete payload.informativeMainData?.service;

    return payload;
  }
}

