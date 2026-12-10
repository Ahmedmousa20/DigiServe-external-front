import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CompaniesService } from '@core/services/features/companies.service';
import { InquiryStore } from '@core/state/company-inquiry.store';

/**
 * Resolves an existing company account for edit mode using LinkedAccount.RequestNumber.
 * The company stepper reads/writes `inquiryStore.data().linkedAccount.company.<field>`, so we
 * hydrate the store with the loaded CompanyModel under that path; the address/account/complete
 * steps then prefill. Edit + linkedAccountId are stored for the PUT api/companies/{id} submit.
 */
export const companyEditResolver: ResolveFn<any> = (route: ActivatedRouteSnapshot) => {
  const service = inject(CompaniesService);
  const store = inject(InquiryStore);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) return of(null);

  return service.getByRequestNumber(requestNumber).pipe(
    map((data: any) => {
      if (data) {
        const linkedAccountId = data.linkedAccountId ?? data.fkLinkedAccountId ?? data.id;
        store.setData({
          linkedAccount: {
            company: data,
            phoneNumber: data.phone ?? data.phoneNumber ?? '',
            requestNumber,
          },
        });
        if (data.entityTypeId != null) {
          store.setDataOfEntityTypeObject({ id: String(data.entityTypeId) });
        }
        store.setEdit(linkedAccountId);
      }
      return data ?? null;
    }),
    catchError(() => of(null))
  );
};
