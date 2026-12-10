// src/shared/model-interceptors/workshop/Modification/workshopModificationDetailsInterceptor.ts

import {
  WorkShopModificationDetails,
  WorkshopModificationHallDetails,
} from '@shared/models/features/workshop/Modification/workshopModification-details';

export class workshopModificationDetailsInterceptor {
  // لو هتبعت نفس الـ model للـ update أو أي عملية تانية
  send(model: WorkShopModificationDetails): any {
    return {};
  }

  receive(data: any): WorkShopModificationDetails {
    const m = new WorkShopModificationDetails();
      // نقرأ بأي casing محتمل (FKRegionId / fkRegionId / regionId...)
      m.id = data.id ?? data.Id ?? null;
      m.fkWorkshopId = data.fkWorkshopId ?? data.FkWorkshopId ?? null;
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
    const hallsRaw = data.workshopModificationHalls ?? data.WorkshopModificationHalls ?? [];

    m.halls = (hallsRaw as any[]).map<WorkshopModificationHallDetails>((h) => ({
      fkHallId: h.fkHallId ?? h.FKHallId ?? null,
      fkWorkshopModificationId: h.fkWorkshopModificationId ?? h.FKWorkshopModificationId ?? null,
    }));

    return m;
  }
}
