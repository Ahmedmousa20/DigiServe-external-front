// src/shared/model-interceptors/lecture/Modification/lectureModificationDetailsInterceptor.ts

import { LectureModificationDetails, LectureModificationHallDetails } from "@shared/models/features/Lecture/modification/lecture.modification.details";


export class lectureModificationDetailsInterceptor {
  // لو هتبعت نفس الـ model للـ update أو أي عملية تانية
  send(model: LectureModificationDetails): any {
    return {};
  }

  receive(data: any): LectureModificationDetails {
    const m = new LectureModificationDetails();
      // نقرأ بأي casing محتمل (FKRegionId / fkRegionId / regionId...)
      m.id = data.id ?? data.Id ?? null;
      m.fkLectureId = data.fkLectureId ?? data.FkLectureId ?? null;
      m.requestNumber = data.requestNumber ?? data.RequestNumber ?? null;

    m.fkRegionId = data.fkRegionId ?? data.fkRegionId ?? null;
    m.fkCityId = data.fkCityId ?? data.FKCityId ?? null;
    m.fkLocationCategoryId = data.fkLocationCategoryId ?? data.FKLocationCategoryId ?? null;
    m.fkLocationId = data.fkLocationId ?? data.FKLocationId ?? null;

    m.numberRegions = data.numberRegions ?? data.NumberRegions ?? null;
    m.amountOfRentedArea = data.amountOfRentedArea ?? data.AmountOfRentedArea ?? null;

    m.lectureDate = data.lectureDate ?? data.lectureDate ?? null;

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

    // include: LectureModificationHalls
    const hallsRaw = data.lectureModificationHalls ?? data.LectureModificationHalls ?? [];

    m.halls = (hallsRaw as any[]).map<LectureModificationHallDetails>((h) => ({
      fkHallId: h.fkHallId ?? h.FKHallId ?? null,
      fkLectureModificationId: h.fkLectureModificationId ?? h.FKLectureModificationId ?? null,
    }));

    return m;
  }
}
