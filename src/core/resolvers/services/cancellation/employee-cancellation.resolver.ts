import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CancellationService } from '@core/services/services/meetings/cancellation/cancellation.Service';
import { EmployeeCancellationReadModel } from '@shared/models/Services/Cancellation/ReadModels/employee-cancellation-read-model';


export const applicantCancellationResolver: ResolveFn<EmployeeCancellationReadModel> = async (
  route
) => {
  const service = inject(CancellationService);

  const serviceId = Number(route.paramMap.get('serviceId'));
  const requestNumber = String(route.paramMap.get('requestNumber') ?? '');

  const data = await firstValueFrom(
    service.getEmployeeCancellationRequest(serviceId, requestNumber)
  );

  return data;
};
