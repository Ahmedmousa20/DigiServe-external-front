import { EventReportWrapper } from "@shared/models/Services/event-report/event-report-wrapper";
import { MainEventReport } from "@shared/models/Services/event-report/main-event-report";
import { ModelInterceptorContract } from "cast-response";

export class EventReportInterceptor implements ModelInterceptorContract<MainEventReport> {
  receive(model: MainEventReport): MainEventReport {
    return model;
  }
  send(model: Partial<MainEventReport>): Partial<MainEventReport> {
    return model;
  }
}
