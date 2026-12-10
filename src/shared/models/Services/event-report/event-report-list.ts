import { BaseCrudModel } from "@core/abstracts/base-crud-model";
import { EventReportService } from "@core/services/event-report/event-report.service";

export class EventReportList extends BaseCrudModel<EventReportList, EventReportService, number> {
  override $$__service_name__$$: string = 'EventReportService';
  applicationNumber!: string;
  shortName?: string;
  dueDateGregorian?: string;
  requestNumber?: string;
  serviceNameEn?: string;
  serviceNameAr?: string;

  reportStatus?: number;
  daysSinceEventEnd?: number;

  fkServiceId?: number;
}

