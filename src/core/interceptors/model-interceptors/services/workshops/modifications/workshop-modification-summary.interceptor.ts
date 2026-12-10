import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';
import { ModelInterceptorContract } from 'cast-response';

export class WorkshopModificationSummaryInterceptor
  implements ModelInterceptorContract<WorkshopModificationSummaryReadModel>
{
  /**
   * Called when sending data to the API.
   * You can strip out properties that should not be persisted.
   */
  send(
    model: Partial<WorkshopModificationSummaryReadModel>
  ): Partial<WorkshopModificationSummaryReadModel> {
    // Example: Remove computed field or local-only data
    delete (model as any)['totalAttendees'];
    return model;
  }

  /**
   * Called when receiving data from the API.
   * You can transform or compute additional properties here.
   */
  receive(model: WorkshopModificationSummaryReadModel): WorkshopModificationSummaryReadModel {
    model.totalAttendees =
      model?.totalAttendees ??
      (model.baseRequest?.localAttendeesNumber ?? 0) +
        (model.baseRequest?.internationalAttendeesNumber ?? 0);

    return model;
  }
}
