import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { Observable } from 'rxjs';

export const ProfileDataResolver: ResolveFn<ProfileData> = (route, state): Observable<ProfileData> => {
    return inject(LinkedAccountService).getProfileData();
};
