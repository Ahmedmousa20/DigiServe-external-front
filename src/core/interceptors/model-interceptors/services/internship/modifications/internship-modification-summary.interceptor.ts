import { InternshipModificationSummaryReadModel } from '@shared/models/Services/internship/modification/readModels/InternshipCreateOrUpdateCapabilitiesHeadquarter';
import { ModelInterceptorContract } from 'cast-response';

export class InternshipModificationSummaryInterceptor
  implements ModelInterceptorContract<InternshipModificationSummaryReadModel>
{
  /**
   * Called when sending data to the API.
   * You can strip out properties that should not be persisted.
   */
  send(
    model: Partial<InternshipModificationSummaryReadModel>
  ): Partial<InternshipModificationSummaryReadModel> {
    // Example: Remove computed field or local-only data
    delete (model as any)['totalAttendees'];
    return model;
  }

  /**
   * Called when receiving data from the API.
   * You can transform or compute additional properties here.
   */
    receive(model: InternshipModificationSummaryReadModel): InternshipModificationSummaryReadModel {
    model.totalAttendees =
      model?.totalAttendees ??
      (model.baseRequest?.localAttendeesNumber ?? 0) +
        (model.baseRequest?.internationalAttendeesNumber ?? 0);

    return model;
  }
}
