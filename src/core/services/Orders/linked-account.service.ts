import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';

import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { userProfile } from '@shared/models/features/Login/Profile';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';
import { CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { ResponseData } from '@shared/models/shared/response/response-data';

@CastResponseContainer({
  $default: {
    model: () => LinkedAccount,
  },
  $pagination: {
    model: () => PaginatedList<LinkedAccount>,
    unwrap: 'data',
    shape: { 'list.*': () => LinkedAccount },
  },
})
@Injectable({
  providedIn: 'root',
})
export class LinkedAccountService extends BaseCrudService<LinkedAccount> {
  override serviceName: string = 'LinkedAccountService';

  override getUrlSegment(): string {
    return this.urlService.URLS.LINKED_ACCOUNTS;
  }

  getLinkedAccountWithDetails(id: Number): Observable<LinkedAccount[]> {
    return this.http
      .get<ListResponseData<LinkedAccount>>(this.getUrlSegment() + '/' + `details/${id}`, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<LinkedAccount>) => {
          return of(response.data);
        })
      );
  }

  refreshLinkedAccount(id: Number): Observable<AuthModel> {
    return this.http
      .put<
        SingleResponseData<AuthModel>
      >(this.getUrlSegment() + '/' + `token/${id}`, null, { withCredentials: true })
      .pipe(
        switchMap((response: SingleResponseData<AuthModel>) => {
          return of(response.data);
        })
      );
  }

  getProfileData(): Observable<ProfileData> {
    return this.http
      .get<SingleResponseData<ProfileData>>(this.getUrlSegment() + '/GetProfileData', {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: SingleResponseData<ProfileData>) => {
          return of(response.data);
        })
      );
  }

  generateLinkedAccountTemplate(linkedAccountId: number) {
    return this.http.put<ResponseData<any>>(
      `${this.getUrlSegment()}/generate-linked-account-template`,
      null,
      {
        params: {
          linkedAccountId: linkedAccountId,
        },
      }
    );
  }
}
