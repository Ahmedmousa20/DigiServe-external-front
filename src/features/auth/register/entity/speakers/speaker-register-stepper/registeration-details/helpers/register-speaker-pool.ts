import { ActivatedRoute } from '@angular/router';

import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { userProfile } from '@shared/models/features/Login/Profile';

export interface RegisterSpeakerPool {
  userProfile: userProfile;
  countryCodes: LookupTypeModel[];
  cities: LookupTypeModel[];
}

export function resolveRegisterSpeakerPool(route: ActivatedRoute): RegisterSpeakerPool {
  return {
    userProfile: route.snapshot.data['userProfile'].data,
    countryCodes: route.snapshot.data['countryCodes'],
    cities: route.snapshot.data['cities'],
  };
}
