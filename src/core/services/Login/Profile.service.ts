import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { userProfile } from '@shared/models/features/Login/Profile';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable } from 'rxjs';

export interface ChangePasswordRequest {
  // currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

@CastResponseContainer({
  $default: {
    model: () => userProfile,
  },
  $pagination: {
    model: () => PaginatedList<userProfile>,
    unwrap: 'data',
    shape: { 'list.*': () => userProfile },
  },
})
@Injectable({
  providedIn: 'root',
})
@Injectable({
  providedIn: 'root',
})
export class ProfileService extends BaseCrudService<userProfile> {
  override serviceName: string = 'ProfileService';

  @CastResponse(() => userProfile)
  getCurrentUserProfile(): Observable<userProfile> {
    return this.http.get<userProfile>(`${this.getUrlSegment()}/me`, {
      withCredentials: true,
    });
  }

  updateUserProfileData(UpdatedObject: userProfile): Observable<userProfile> {
    return this.http.put<userProfile>(`${this.getUrlSegment()}`, UpdatedObject, {
      withCredentials: true,
    });
  }

  changePassword(data: any): Observable<ChangePasswordResponse> {
    return this.http.put<ChangePasswordResponse>(`${this.getUrlSegment()}/password`, data, {
      withCredentials: true,
    });
  }

  override getUrlSegment(): string {
    return this.urlService.URLS.UserProfile;
  }
}
