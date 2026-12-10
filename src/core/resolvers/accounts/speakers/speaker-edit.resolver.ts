import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { SpeakerService } from '@core/services/speaker/speaker.service';
import { RegisterSpeakerStore } from '@features/auth/register/entity/speakers/speaker-register-stepper/stores/register-speaker-store';

/**
 * Resolves an existing speaker account for edit mode using LinkedAccount.RequestNumber.
 * The flow is store-driven (step routes drop route params), so this hydrates the store with
 * the loaded model + previous events and marks edit + linkedAccountId; the registration form
 * (built by the factory from the store) then auto-prefills its editable fields.
 */
export const speakerEditResolver: ResolveFn<any> = (route: ActivatedRouteSnapshot) => {
  const service = inject(SpeakerService);
  const store = inject(RegisterSpeakerStore);
  const requestNumber = route.paramMap.get('requestNumber');
  if (!requestNumber) return of(null);

  return service.getByRequestNumber(requestNumber).pipe(
    map((data: any) => {
      if (data) {
        const hasOldActivities = !!data.hasOldActivitiesAsSpeaker;
        store.patchSpeaker({
          id: data.id ?? 0,
          entityTypeId: Number(ENTITIES_ENUM.SPEAKERS),
          fkResidenceCountryId: data.fkResidenceCountryId,
          countryCode: data.countryCode ?? null,
          speciality: data.speciality ?? null,
          personalPhotoId: data.personalPhotoId ?? null,
          bio: data.bio ?? null,
          licenseDocId: data.licenseDocId ?? null,
          hasOldActivitiesAsSpeaker: hasOldActivities,
        });
        store.sethasOldActivitiesAsSpeaker(hasOldActivities);
        store.setRecentSpeakerEvents(data.speakerEvents ?? []);
        store.setStep(1);
        store.setEdit(data.fkLinkedAccountId ?? data.id);
      }
      return data ?? null;
    }),
    catchError(() => of(null))
  );
};
