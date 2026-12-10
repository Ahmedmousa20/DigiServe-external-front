import { Router } from '@angular/router';
import { inject, Injectable } from '@angular/core';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { REQUEST_PROCESS_TYPE_ENUM } from '@core/enums/request-process-type-enum';
import { STATUS_ENUM } from '@core/enums/status-enum';

@Injectable({ providedIn: 'root' })
export class DynamicNavigationService {
  private router = inject(Router);

  /**
   * Navigate dynamically based on serviceId, processId, and statusId
   * @param item Single request item from API
   */
  navigate(
    item: any,
    isCreateModification = false,
    isCreateCancellation = false,
    isPreview = false
  ) {
    debugger;
    const serviceId = Number(item?.fkServiceId);
    const processId = Number(item?.processId);
    const fkStatusId = Number(item?.fkStatusId);
    const reqNo = item?.requestNumber;
    const ParentReqNo = item?.parentRequestNumber || item?.applicationNumber;
    let route = '404';

    switch (serviceId) {
      case SERVICE_TYPE_ENUM.WORKSHOP:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `workshop-v1/${reqNo}`
              : `workshop-preview-v1/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `workshop-modification-v1/update/${reqNo}`
              : `workshop-modification-preview-v1/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `workshop-v1/${ParentReqNo}/cancellation/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `workshop-v1/draft/${reqNo}`,
          createModificationRoute: `workshop-modification-v1/${reqNo}`,
          createCancellationRoute: `workshop-v1/${reqNo}/cancellation/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;
      case SERVICE_TYPE_ENUM.INTERNSHIP:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `internship-v1/${reqNo}`
              : `internship-preview-v1/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `internship-modification-v1/update/${reqNo}`
              : `internship-modification-preview-v1/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `internship-v1/${ParentReqNo}/cancellation/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `internship-v1/draft/${reqNo}`,
          createModificationRoute: `internship-modification-v1/${reqNo}`,
          createCancellationRoute: `internship/${reqNo}/cancellation/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.INFORMATIVE:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `informative/${reqNo}`
              : `informative-preview/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `informative-modification/update/${reqNo}`
              : `informative-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `informative-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `informative/draft/${reqNo}`,
          createModificationRoute: `informative-modification/${reqNo}`,
          createCancellationRoute: `informative-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.LECTURE:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `lecture-v1/${reqNo}`
              : `lecture-preview-v1/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `lecture-modification-v1/update/${reqNo}`
              : `lecture-modification-preview-v1/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `lecture-cancellation/${ParentReqNo}/cancellation/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `lecture-v1/draft/${reqNo}`,
          createModificationRoute: `lecture-modification-v1/${reqNo}`,
          createCancellationRoute: `lecture-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.GATHERING:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `gathering-v1/${reqNo}`
              : `gathering-preview-v1/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `gathering-modification-v1/update/${reqNo}`
              : `gathering-modification-preview-v1/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `gathering/${ParentReqNo}/cancellation/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `gathering-v1/draft/${reqNo}`,
          createModificationRoute: `gathering-modification-v1/${reqNo}`,
          createCancellationRoute: `gathering/${reqNo}/cancellation/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.CONFERENCE:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `conference/${reqNo}`
              : `conference-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `conference-modification/update/${reqNo}`
              : `conference-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `conference-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `conference/draft/${reqNo}`,
          createModificationRoute: `conference-modification/${reqNo}`,
          createCancellationRoute: `conference-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;
      case SERVICE_TYPE_ENUM.FORUM:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `forum/${reqNo}`
              : `forum-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `forum-modification/update/${reqNo}`
              : `forum-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `forum-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `forum/draft/${reqNo}`,
          createModificationRoute: `forum-modification/${reqNo}`,
          createCancellationRoute: `forum-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.COMMERCIAL:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `commercial/${reqNo}`
              : `commercial-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `commercial-modification/update/${reqNo}`
              : `commercial-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `commercial-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `commercial/draft/${reqNo}`,
          createModificationRoute: `commercial-modification/${reqNo}`,
          createCancellationRoute: `commercial-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.CONSUMPTIVE:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `consumptive/${reqNo}`
              : `consumptive-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `consumptive-modification/update/${reqNo}`
              : `consumptive-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `consumptive-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `consumptive/draft/${reqNo}`,
          createModificationRoute: `consumptive-modification/${reqNo}`,
          createCancellationRoute: `consumptive-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `accompanying-commercial/${reqNo}`
              : `accompanying-commercial-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `accompanying-commercial-modification/update/${reqNo}`
              : `accompanying-commercial-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `accompanying-commercial-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `accompanying-commercial/draft/${reqNo}`,
          createModificationRoute: `accompanying-commercial-modification/${reqNo}`,
          createCancellationRoute: `accompanying-commercial-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;
      case SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `accompanying-consumptive/${reqNo}`
              : `accompanying-consumptive-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `accompanying-consumptive-modification/update/${reqNo}`
              : `accompanying-consumptive-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `accompanying-consumptive-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `accompanying-consumptive/draft/${reqNo}`,
          createModificationRoute: `accompanying-consumptive-modification/${reqNo}`,
          createCancellationRoute: `accompanying-consumptive-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;

      case SERVICE_TYPE_ENUM.SEMINAR:
        route = this.getRouteByProcess({
          processId,
          fkStatusId,
          reqNo,
          newRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `seminar/${reqNo}`
              : `seminar-details/${reqNo}`,
          modificationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `seminar-modification/update/${reqNo}`
              : `seminar-modification-preview/${reqNo}`,
          cancellationRoute:
            fkStatusId == STATUS_ENUM.PENDING_COMPLETION_OF_REQUIREMENTS && !isPreview
              ? `seminar-cancellation/${ParentReqNo}/update/${reqNo}`
              : `cancel-request/preview/${serviceId}/${reqNo}`,
          draftRoute: `seminar/draft/${reqNo}`,
          createModificationRoute: `seminar-modification/${reqNo}`,
          createCancellationRoute: `seminar-cancellation/${reqNo}/create`,
          isCreateModification,
          isCreateCancellation,
        });
        break;
      default:
        route = '404';
    }

    this.router.navigate([route]);
  }

  private getRouteByProcess(params: {
    processId: number;
    fkStatusId: number;
    reqNo: any;
    newRoute: string;
    modificationRoute: string;
    cancellationRoute: string;
    draftRoute: string;
    createModificationRoute: string;
    createCancellationRoute: string;
    isCreateModification?: boolean;
    isCreateCancellation?: boolean;
  }) {
    debugger;
    if (params.isCreateModification) return params.createModificationRoute;
    if (params.isCreateCancellation) return params.createCancellationRoute;

    switch (params.processId) {
      case REQUEST_PROCESS_TYPE_ENUM.NEW:
        return params.fkStatusId == STATUS_ENUM.DRAFT ? params.draftRoute : params.newRoute;

      case REQUEST_PROCESS_TYPE_ENUM.MODIFICATION:
        return params.modificationRoute;

      case REQUEST_PROCESS_TYPE_ENUM.CANCELLATION:
        return params.cancellationRoute;

      default:
        return '404';
    }
  }
}
