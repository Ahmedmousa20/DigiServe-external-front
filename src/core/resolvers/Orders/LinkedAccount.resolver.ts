import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';

export const LinkedAccountResolver: ResolveFn<LinkedAccount[]> = (route: ActivatedRouteSnapshot) => {
  const linkedAccountService = inject(LinkedAccountService);
  const id = route.paramMap.get('id');
  return linkedAccountService.getLinkedAccountWithDetails(Number(id));
};
