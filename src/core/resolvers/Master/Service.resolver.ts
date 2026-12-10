import { Service } from '@shared/models/features/Master/Service/service';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const ServiceResolver: ResolveFn<Service | null> = () => {
  const serviceService = inject(ServiceService);
  return serviceService.ServiceWithItsSubservicesAndEntityType();
};
