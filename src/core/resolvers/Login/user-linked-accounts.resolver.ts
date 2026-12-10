import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { ProfileService } from '@core/services/Login/Profile.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';

/**
 * Resolves the linked accounts of the logged-in user from `user-profile/me` rather than local
 * storage: storage is only refreshed on login/account switch, so it misses accounts created in
 * the current session (and keeps ones removed server-side).
 *
 * Falls back to the cached lists when the call fails, so navigation is never blocked.
 */
export const UserLinkedAccountsResolver: ResolveFn<LinkedAccount[]> = () => {
  const profileService = inject(ProfileService);
  const localStorageService = inject(LocalStorageService);

  return profileService.getCurrentUserProfile().pipe(
    // The endpoint answers with the raw ApiResponse envelope, hence the `.data` unwrap.
    map((response: any) => (response?.data ?? response)?.linkedAccounts ?? []),
    catchError((err) => {
      console.error('Error loading linked accounts', err);
      return of(getLinkedAccountsFromStorage(localStorageService));
    })
  );
};

function getLinkedAccountsFromStorage(localStorageService: LocalStorageService): LinkedAccount[] {
  const linkedAccounts =
    (localStorageService.get(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS) as LinkedAccount[]) || [];
  const currentLinkedAccount = localStorageService.get(
    LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT
  ) as LinkedAccount;
  return currentLinkedAccount ? [...linkedAccounts, currentLinkedAccount] : [...linkedAccounts];
}
