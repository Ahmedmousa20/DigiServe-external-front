import { userProfile } from '@shared/models/features/Login/Profile';
import { ProfileService } from '@core/services/Login/Profile.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

export const ProfileResolver: ResolveFn<userProfile | null> = () => {
  const profileService = inject(ProfileService);
  return profileService.getCurrentUserProfile();
};
