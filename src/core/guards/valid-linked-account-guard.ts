import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';
import { AuthHelperService } from '@core/services/shared/auth-helper.service';

export const validLinkedAccountGuard: CanActivateFn = () => {
  const router = inject(Router);
  const localStorageService = inject(LocalStorageService);
  const authHelper = inject(AuthHelperService);
  return authHelper.isLoggedIn$().pipe(
    map((isLoggedIn) => {
      if (!isLoggedIn) {
        return router.createUrlTree(['/login']);
      }
      const currentLinkedAccount = getCurrentLinkedAccount();
      if (currentLinkedAccount) {
        return navigateBasedOnLinkedAccount(currentLinkedAccount);
      } else {
        return router.createUrlTree(['/home-individual']);
      }
    })
  );
  // ===== Helpers =====

  function getCurrentLinkedAccount(): LinkedAccount | null {
    return localStorageService.get(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT
    ) as LinkedAccount | null;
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
        return true;

      default:
        return router.createUrlTree(['/home-individual']);
    }
  }
};
