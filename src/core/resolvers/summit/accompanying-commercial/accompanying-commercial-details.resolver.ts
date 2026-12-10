import { Commercial } from '@/models/features/exhibition/commercial/commercial';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { AccompanyingCommercialService } from '@core/services/features/summit/accompanying-commercial.service';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';

export const AccompanyingCommercialDetailsResolver: ResolveFn<SummitPreview> = (route) => {
  const commercialService = inject(AccompanyingCommercialService);
  const requestNumber = route.paramMap.get('requestNumber');
  return commercialService.getAccompanyingCommercialDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
