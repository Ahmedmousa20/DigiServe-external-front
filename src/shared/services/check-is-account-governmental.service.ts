import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CheckIsAccountGovernmental {
  checkIsAccountGovernmental(): boolean {
    const account = localStorage.getItem('CURRENT_LINKED_ACCOUNT');
    if (!account) {
      return false;
    }
    const parsedAccount = JSON.parse(account);
    return parsedAccount?.entityTypeId == 11;
  }
}
