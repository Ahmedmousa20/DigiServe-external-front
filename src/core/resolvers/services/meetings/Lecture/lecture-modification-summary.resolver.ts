import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { catchError, map, of, switchMap } from 'rxjs';

import { LectureModificationSummaryReadModel } from '@shared/models/Services/Lecture/Modification/ReadModels/lecture-modification-summary-read-model';
import { LectureModificationSummaryService } from '@core/services/services/meetings/Lectuer/lecture-modification-summary.service';
import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';
import { ApplicationInboxRequestFilter } from '@shared/models/Services/applicantInboxRequest-filter';

function validSubmissionDate(value: string | Date | null | undefined): string | Date | null {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  // The API uses the .NET minimum date for an unset creation timestamp.
  return date.getUTCFullYear() > 1 ? value : null;
}

export const lectureModificationSummaryResolver: ResolveFn<LectureModificationSummaryReadModel> = (
  route
) => {
  const service = inject(LectureModificationSummaryService);
  const inboxService = inject(ApplicantInboxRequestService);
  const requestNumber = route.paramMap.get('requestNumber') ?? '';

  return service.getSummaryByLectureId(requestNumber).pipe(
    switchMap((data) => {
      const summary = Object.assign(new LectureModificationSummaryReadModel(), data);
      summary.submissionDate =
        validSubmissionDate(summary.modification?.applicationInbox?.creationDate) ??
        validSubmissionDate(summary.modification?.creationDate);

      if (summary.submissionDate || !requestNumber) return of(summary);

      const normalizedRequestNumber = requestNumber.toUpperCase();
      const filter = new ApplicationInboxRequestFilter();
      filter.requestNumber = requestNumber;
      return inboxService.loadMyInboxPaginated(undefined, filter).pipe(
        map(({ list }) => {
          const request = list.find(
            (item) => item.requestNumber?.toUpperCase() === normalizedRequestNumber
          );
          summary.submissionDate = validSubmissionDate(request?.creationDate);
          return summary;
        }),
        catchError(() => of(summary))
      );
    })
  );
};
