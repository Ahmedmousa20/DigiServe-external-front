import { dateToTimeOnlyString, formatDateToISO } from '@core/utils/general-helper';
import { ModelInterceptorContract } from 'cast-response';
import { Seminar } from '@shared/models/features/summit/seminar/seminar';

export class SeminarInterceptor implements ModelInterceptorContract<Seminar> {
  receive(data: any): Seminar {
    let model = new Seminar();
    if (!data) return model;
    model = { ...data };
    return model;
  }

  send(model: Partial<Seminar>): Partial<Seminar> {
    const payload = { ...model } as any;

    if (payload.summitDate) {
      payload.summitDate.timeFrom = dateToTimeOnlyString(
        model.summitDate?.timeFrom as Date | null
      ) as any;
      payload.summitDate.timeTo = dateToTimeOnlyString(
        model.summitDate?.timeTo as Date | null
      ) as any;

      if (payload.summitDate.issueDateGregorian) {
        payload.summitDate.issueDateGregorian = formatDateToISO(
          payload.summitDate.issueDateGregorian as unknown as Date
        ) as any;
      }

      if (payload.summitDate.dueDateGregorian) {
        payload.summitDate.dueDateGregorian = formatDateToISO(
          payload.summitDate.dueDateGregorian as unknown as Date
        ) as any;
      }
    }

    if (payload.summitAttendance) {
      if (payload.summitAttendance.paymentValue != null) {
        payload.summitAttendance.paymentValue = String(payload.summitAttendance.paymentValue);
      }
      if (payload.summitAttendance.summitTargetGroups) {
        const tgs = payload.summitAttendance.summitTargetGroups;
        if (Array.isArray(tgs)) {
          const hasOther = tgs.some((item: any) => item.id === 'other' || item.id === 'أخرى');
          if (hasOther) {
            delete payload.summitAttendance.summitTargetGroups;
          } else {
            payload.summitAttendance.summitTargetGroups = tgs.map((item: any) => ({
              fkTargetGroup: item.id,
            }));
          }
        }
      }
    }

    if (payload.summitPlace) {
      if (Array.isArray(payload.summitPlace.halls)) {
        payload.summitPlace.halls = payload.summitPlace.halls.map((item: any) => ({
          fkHallId: item.id,
        }));
      }
    }

    if (payload.summitClassificationAndTitle) {
      if (Array.isArray(payload.summitClassificationAndTitle.summitMediaCoverageLevels)) {
        payload.summitClassificationAndTitle.summitMediaCoverageLevels =
          payload.summitClassificationAndTitle.summitMediaCoverageLevels.map((item: any) => ({
            fkMediaCoverageLevel: item.id,
          }));
      }
    }

    // if (payload.seminarParticipantsData) {
    //   if (Array.isArray(payload.seminarParticipantsData.summitTargetEntities)) {
    //     payload.seminarParticipantsData.summitTargetEntities =
    //       payload.seminarParticipantsData.summitTargetEntities.map((item: any) => ({
    //         fkTargetEntity: item.id,
    //       }));
    //   }
    // }
    if (payload.seminarParticipantsData) {
      if (payload.seminarParticipantsData.otherTargetEntity != null) {
        payload.seminarParticipantsData.otherTargetEntity = String(payload.seminarParticipantsData.otherTargetEntity);
      }
      if (payload.seminarParticipantsData.summitTargetEntities) {
        const tgs = payload.seminarParticipantsData.summitTargetEntities;
        if (Array.isArray(tgs)) {
          const hasOther = tgs.some((item: any) => item.id === 'other' || item.id === 'أخرى');
          if (hasOther) {
            delete payload.seminarParticipantsData.summitTargetEntities;
          } else {
            payload.seminarParticipantsData.summitTargetEntities = tgs.map((item: any) => ({
              fkTargetEntity: item.id,
            }));
          }
        }
      }
    }

    if (payload.summitSpeakersParticipants) {
      if (Array.isArray(payload.summitSpeakersParticipants.summitParticipatingCountries)) {
        payload.summitSpeakersParticipants.summitParticipatingCountries =
          payload.summitSpeakersParticipants.summitParticipatingCountries.map((item: any) => ({
            fkCountryId: item.id,
          }));
      }
    }

    delete payload['$$__service_name__$$'];
    delete payload.informativeManagerModalDataModel;
    if (payload.summitOwnerAndStaff) {
      delete payload.summitOwnerAndStaff.mangersData;
    }
    if (payload.summitClassificationAndTitle) {
      delete payload.summitClassificationAndTitle.service;
      delete payload.summitClassificationAndTitle.internationalEventDateGregorian;
      delete payload.summitClassificationAndTitle.internationalEventDateHijri;
      delete payload.summitClassificationAndTitle.internationalVersionNumber;
      delete payload.summitClassificationAndTitle.localEventDateGregorian;
      delete payload.summitClassificationAndTitle.localEventDateHijri;
      delete payload.summitClassificationAndTitle.localVersionNumber;
      delete payload.summitClassificationAndTitle.fkcountryId;
      delete payload.summitClassificationAndTitle.fkcityId;
    }
    if (payload.summitDate) {
      delete payload.summitDate.filesResetOnce;
    }

    return payload;
  }
}
