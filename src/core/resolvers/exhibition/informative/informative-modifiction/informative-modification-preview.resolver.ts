import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { InformativeModificationV2Service } from '@core/services/features/exhibition/informative-modificationV2';

export const InformativeModificationPreviewResolver: ResolveFn<any> = (route) => {
  const informativeModificationService = inject(InformativeModificationV2Service);
  const requestNumber = route.paramMap.get('requestNumber');
  return informativeModificationService.getInformativeModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};


