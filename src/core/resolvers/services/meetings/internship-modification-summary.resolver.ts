import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { map } from 'rxjs/operators';

import { InternshipModificationSummaryService } from '@core/services/services/meetings/internship-modification-summary.service';
import { InternshipModificationSummaryReadModel } from '@shared/models/Services/internship/modification/readModels/internshipModificationSummaryReadModel';

export const internshipModificationSummaryResolver: ResolveFn<
    InternshipModificationSummaryReadModel
> = (route) => {
    const service = inject(InternshipModificationSummaryService);
    const requestNumber = route.paramMap.get('requestNumber') ?? '';

    return service
        .getSummaryByInternshipId(requestNumber)
        .pipe(map((data) => Object.assign(new InternshipModificationSummaryReadModel(), data)));
};
