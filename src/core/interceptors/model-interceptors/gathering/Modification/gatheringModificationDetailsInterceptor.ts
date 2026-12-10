// src/shared/model-interceptors/gathering/Modification/gatheringModificationDetailsInterceptor.ts

import {
  GatheringModificationDetails,
  GatheringModificationHallDetails,
} from '@shared/models/features/gathering/Modification/gatheringModification-details';

export class gatheringModificationDetailsInterceptor {
  // لو هتبعت نفس الـ model للـ update أو أي عملية تانية
  send(model: GatheringModificationDetails): any {
    return {};
  }

  receive(data: any): GatheringModificationDetails {
    const m = new GatheringModificationDetails();
      // نقرأ بأي casing محتمل (FKRegionId / fkRegionId / regionId...)
      m.id = data.id ?? data.Id ?? null;
      m.fkGatheringId = data.fkGatheringId ?? data.FkGatheringId ?? null;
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

    // include: GatheringModificationHalls
    const hallsRaw = data.gatheringModificationHalls ?? data.GatheringModificationHalls ?? [];

    m.halls = (hallsRaw as any[]).map<GatheringModificationHallDetails>((h) => ({
      fkHallId: h.fkHallId ?? h.FKHallId ?? null,
      fkGatheringModificationId: h.fkGatheringModificationId ?? h.FKGatheringModificationId ?? null,
    }));

    return m;
  }
}
