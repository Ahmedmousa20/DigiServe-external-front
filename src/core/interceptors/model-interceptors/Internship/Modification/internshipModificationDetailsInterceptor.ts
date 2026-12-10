// src/shared/model-interceptors/workshop/Modification/workshopModificationDetailsInterceptor.ts

import { InternshipModificationDetails, InternshipModificationHallDetails } from '@shared/models/features/internship/Modification/internshipModification-details';

export class InternshipModificationDetailsInterceptor {
  // لو هتبعت نفس الـ model للـ update أو أي عملية تانية
  send(model: InternshipModificationDetails): any {
    return {};
  }

  receive(data: any): InternshipModificationDetails {
    const m = new InternshipModificationDetails();
    // نقرأ بأي casing محتمل (FKRegionId / fkRegionId / regionId...)
    m.id = data.id ?? data.Id ?? null;
    m.fkInternshipId = data.fkInternshipId ?? data.FkInternshipId ?? null;
    m.requestNumber = data.requestNumber ?? data.RequestNumber ?? null;

    m.fkRegionId = data.fkRegionId ?? data.fkRegionId ?? null;
    m.fkCityId = data.fkCityId ?? data.FKCityId ?? null;
    m.fkLocationCategoryId = data.fkLocationCategoryId ?? data.FKLocationCategoryId ?? null;
    m.fkLocationId = data.fkLocationId ?? data.FKLocationId ?? null;

    m.numberRegions = data.numberRegions ?? data.NumberRegions ?? null;
    m.amountOfRentedArea = data.amountOfRentedArea ?? data.AmountOfRentedArea ?? null;

    m.issueDateGregorian = data.issueDateGregorian ?? data.IssueDateGregorian ?? null;
    m.dueDateGregorian = data.dueDateGregorian ?? data.DueDateGregorian ?? null;

    m.issueAppointment = data.issueAppointment ?? data.IssueAppointment ?? null;
    m.dueAppointment = data.dueAppointment ?? data.DueAppointment ?? null;

    m.note = data.note ?? data.Note ?? null;
    m.editReason = data.editReason ?? data.EditReason ?? null;
    m.externalNote = data.externalNote ?? data.ExternalNote ?? null;

    m.conditionsAndTermsApproval =
      data.conditionsAndTermsApproval ?? data.ConditionsAndTermsApproval ?? null;
    m.financialFeesApproval = data.financialFeesApproval ?? data.FinancialFeesApproval ?? null;
    m.informationCorrectApproval =
      data.informationCorrectApproval ?? data.InformationCorrectApproval ?? null;

    // include: WorkshopModificationHalls
    const hallsRaw = data.internshipModificationHalls ?? data.internshipModificationHalls ?? [];

    m.halls = (hallsRaw as any[]).map<InternshipModificationHallDetails>((h) => ({
      fkHallId: h.fkHallId ?? h.FKHallId ?? null,
      fkInternshipModificationId: h.fkInternshipModificationId ?? h.FKInternshipModificationId ?? null,
    }));

    m.meetingRequestModificationGeneralDataModel = data.meetingRequestModificationGeneralDataModel ?? data.MeetingRequestModificationGeneralDataModel ?? null;

    return m;
  }
}
