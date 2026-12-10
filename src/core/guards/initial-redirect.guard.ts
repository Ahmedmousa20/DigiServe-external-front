import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';
import { AuthHelperService } from '@core/services/shared/auth-helper.service';

export const initialRedirectGuard: CanActivateFn = () => {
  const router = inject(Router);
  const localStorageService = inject(LocalStorageService);
  const authHelper = inject(AuthHelperService);

  return authHelper.isLoggedIn$().pipe(
    map((isLoggedIn) => {
      // 🔐 Not logged in
      if (!isLoggedIn) {
        return router.createUrlTree(['/login']);
      }

      const currentLinkedAccount = getCurrentLinkedAccount();
      const allLinkedAccounts = getAllLinkedAccounts();

      // 1️⃣ No linked accounts at all
      // if (!currentLinkedAccount && allLinkedAccounts.length === 0) {
      //   return router.createUrlTree(['/login']);
      // }

      // 3️⃣ Has current linked account
      if (currentLinkedAccount) {
        return navigateBasedOnLinkedAccount(currentLinkedAccount);
      } else {
        return router.createUrlTree(['/home-individual']);
      }

      // 🧩 fallback
      //   return router.createUrlTree(['/401']);
    })
  );
  // ===== Helpers =====

  function getCurrentLinkedAccount(): LinkedAccount | null {
    return localStorageService.get(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT
    ) as LinkedAccount | null;
  }

  function getAllLinkedAccounts(): LinkedAccount[] {
    return (localStorageService.get(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS) as LinkedAccount[]) || [];
  }

  function navigateBasedOnLinkedAccount(account: LinkedAccount) {
    switch (account.statusId) {
      case LinkedAccountStatus.WAITING_FOR_LINKED:
      case LinkedAccountStatus.WAITING_FOR_INVOICE_PAYMENT:
      case LinkedAccountStatus.PENDING_COMPLETION_OF_REQUIREMENTS:
      case LinkedAccountStatus.CANCELED_ACCOUNT:
        return router.createUrlTree([`/home-account-pending/${account.id}`]);

      // case LinkedAccountStatus.CANCELED_ACCOUNT:
      //   return router.createUrlTree(['/home-individual']);

      case LinkedAccountStatus.LINKED_ACCOUNT:
        return router.createUrlTree(['/entity-home']);

      default:
        return router.createUrlTree(['/home-individual']);
    }
  }
};
