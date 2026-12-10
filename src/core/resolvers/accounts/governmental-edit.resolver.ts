import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { GovernmentalService } from '@core/services/governmental/governmental.service';
import { RegisterGovermnetalStore } from '@features/auth/register/entity/governmental-organization/helpers/govermnetal-registration-store';
import { WriteGovernmentalModel } from '@shared/models/accounts/governmentals/write-models/write-government-model';

/** Maps the flat read model into the WriteGovernmentalModel the store/form expect. */
function mapReadToWrite(d: any): WriteGovernmentalModel {
  return {
    entityTypeId: d?.entityTypeId ?? Number(ENTITIES_ENUM.GOVERNMENTAL_ACCOUNT),
    subTypeId: d?.subTypeId ?? null,
    organizationCategory: d?.organizationCategory ?? '',
    name: d?.name ?? '',
    mailbox: d?.mailbox ?? '',
    phone: d?.phone ?? '',
    faxCode: d?.faxCode ?? '',
    email: d?.email ?? '',
    buildingNumber: d?.buildingNumber ?? '',
    mailboxCode: d?.mailboxCode ?? '',
    destrict: d?.destrict ?? '',
    street: d?.street ?? '',
    city: d?.city ?? '',
    subNumber: d?.subNumber ?? '',
    shortAddress: d?.shortAddress ?? '',
    websiteUrl: d?.websiteUrl ?? null,
    rulesAndTermsAcceptance: d?.rulesAndTermsAcceptance ?? false,
    authorizationLetterAttachmentDocId: d?.authorizationLetterAttachmentDocId ?? '',
  };
}

/**
 * Resolves an existing governmental account for edit mode using LinkedAccount.RequestNumber.
 * The flow is store-driven (step routes drop route params), so this hydrates the store with
 * the loaded model and marks edit + linkedAccountId; the registration form then auto-prefills.
 */
export const governmentalEditResolver: ResolveFn<any> = (route: ActivatedRouteSnapshot) => {
  const service = inject(GovernmentalService);
  const store = inject(RegisterGovermnetalStore);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) return of(null);

  return service.getByRequestNumber(requestNumber).pipe(
    map((data: any) => {
      if (data) {
        store.patchGovernmental(mapReadToWrite(data));
        // UpdateAsync keys off LinkedAccount.id in the route, not the governmental account's own id.
        store.setEdit(data.linkedAccount?.id ?? data.fkLinkedAccountId ?? data.id);
      }
      return data ?? null;
    }),
    catchError(() => of(null))
  );
};
