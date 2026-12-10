import { dateToTimeOnlyString, formatDateToISO, timeOnlyToDate } from '@core/utils/general-helper';
import { Forum } from '@shared/models/features/summit/forum/forum';
import { ModelInterceptorContract } from 'cast-response';

export class ForumInterceptor implements ModelInterceptorContract<Forum> {
  receive(data: any): Forum {
    let model = new Forum();

    if (!data) return model;
    model = { ...data };

    return model;
  }

  send(model: Partial<Forum>): Partial<Forum> {
    const payload: Partial<Forum> & Record<string, any> = { ...model } as Forum;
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

    if (payload.summitAttendance && payload.summitAttendance.paymentValue) {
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
        payload.summitClassificationAndTitle.summitMediaCoverageLevels?.map(
          (item: any) => ({
            fkMediaCoverageLevel: item.id,
          })
        );
    }

    if (payload.forumParticipantsData) {
      payload.forumParticipantsData.summitTargetEntities =
        payload.forumParticipantsData.summitTargetEntities?.map((item: any) =>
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

    if (payload.summitOwnerAndStaff && payload.summitOwnerAndStaff.isEventOwnerGovernmentOrOther == false) {
      payload.summitOwnerAndStaff.isInsideKingdom = null
      payload.summitOwnerAndStaff.unifiedNumber = null
      payload.summitOwnerAndStaff.ownerEntityName = null
      payload.summitOwnerAndStaff.responsiblePersonName = null
      payload.summitOwnerAndStaff.mobileNumber = null
      payload.summitOwnerAndStaff.email = null
      payload.summitOwnerAndStaff.authorizationLetterAttachmentDocId = null
      payload.summitOwnerAndStaff.businessActivity = null

    }else if (payload.summitOwnerAndStaff) {
      if (payload.summitOwnerAndStaff.isInsideKingdom) {
        payload.summitOwnerAndStaff.ownerEntityName = null
        payload.summitOwnerAndStaff.responsiblePersonName = null
        payload.summitOwnerAndStaff.mobileNumber = null
        payload.summitOwnerAndStaff.email = null
        // payload.summitOwnerAndStaff.authorizationLetterAttachmentDocId = null
        payload.summitOwnerAndStaff.businessActivity = null

      }else{
        payload.summitOwnerAndStaff.unifiedNumber = null

      }
    }

    //  payload.halls = payload.halls?.map((item : any) => ({fkHallId: item.id}));

    delete payload['$$__service_name__$$'];
    delete payload.forumManagerModalDataModel;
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
    delete payload.forumParticipantsData?.accompanyingCommercialProducts;

    return payload;
  }
}
