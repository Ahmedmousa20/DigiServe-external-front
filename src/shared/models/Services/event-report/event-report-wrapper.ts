import { InterceptModel } from "cast-response";
import { MainEventReport } from "./main-event-report";
import { ReportBaseRequest } from "./report-base-request";
import { ApplicantInboxRequestService } from "@core/services/services/applicantInboxRequest.service";
import { EventReportService } from "@core/services/event-report/event-report.service";
import { BaseCrudModel } from "@core/abstracts/base-crud-model";
import { EventReportInterceptor } from "@core/interceptors/model-interceptors/event-report/event-report.interceptor";

// const { send, receive } = new EventReportInterceptor();

// @InterceptModel({ send, receive })
export class EventReportWrapper  //extends BaseCrudModel<EventReportWrapper,  EventReportService> 
{
  // override $$__service_name__$$: string = 'EventReportService';
    reportBaseRequest?: ReportBaseRequest;
    mainEventReport?: MainEventReport;
}