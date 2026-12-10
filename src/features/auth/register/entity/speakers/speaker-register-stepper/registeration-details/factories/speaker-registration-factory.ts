import { RegisterSpeakerEventPool } from '../helpers/register-speaker-event-pool';
import { validationPatterns } from '../../../../../../../../shared/validators/custom-validators';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WriteSpeakerEventModel } from '@shared/models/accounts/speakers/write-models/write-speaker-event-model';
import { WriteSpeakerModel } from '@shared/models/accounts/speakers/write-models/write-speaker-model';
import { RegisterSpeakerPool } from '../helpers/register-speaker-pool';
import { inject, Injectable } from '@angular/core';
import { RegisterSpeakerStore } from '../../stores/register-speaker-store';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';

@Injectable({ providedIn: 'root' })
export class SpeakerRegistrationFactory {

  store = inject(RegisterSpeakerStore);

  createForm(fb: FormBuilder) {
    const speakerEvents = fb.array([]);
    const speakerForm = fb.group({
      fkResidenceCountryId: [this.store.speaker().fkResidenceCountryId, Validators.required],
      countryCode: [this.store.speaker().countryCode, Validators.required],
      speciality: [this.store.speaker().speciality, Validators.required],
      personalPhotoId: [this.store.speaker().personalPhotoId],
      bio: [this.store.speaker().bio, [Validators.required, Validators.maxLength(250)]],
      licenseDocId: [this.store.speaker().licenseDocId],
      hasOldActivitiesAsSpeaker: [this.store.speaker().hasOldActivitiesAsSpeaker, Validators.required],
      speakerEvents,
    });

    const eventForm = fb.group({
      fkEconomicSectionId: [null, Validators.required],
      fkClassificationGroupId: [null, Validators.required],
      fkCategoryId: [null, Validators.required],
      name: [null, Validators.required],
      fkServiceId: [null, Validators.required],
      fkCountryId: [null, Validators.required],
      issueDate: [null, Validators.required],
      description: [null, Validators.required],
    });

    return { speakerForm, eventForm };
  }

  static initSpeaker(): WriteSpeakerModel {
    return {
      id: 0,
      entityTypeId: Number(ENTITIES_ENUM.SPEAKERS),
      fkResidenceCountryId: 0,
      countryCode: '',
      speciality: '',
      personalPhotoId: null,
      bio: '',
      licenseDocId: null,
      hasOldActivitiesAsSpeaker: false,
      isEmailVerified: false,
      fkNationalityId: null,
      fkGenderId: null,
      fkEducationLevelId: null,
      fkCityId: null,
      fkRegionId: null,
      fullNameAr: null,
      fullNameEn: null,
      ssn: null,
      birthDate: null,
      email: null,
      phone: null,
      rulesAndTermsAcceptance: false,
      speakerEvents: [],
    };
  }

  static mapToWriteSpeakerModel(speakerForm: FormGroup, registerSpeakerPool: RegisterSpeakerPool, recentSpeakerEvents: WriteSpeakerEventModel[]): WriteSpeakerModel {
    const v = speakerForm.getRawValue();
    return {
      id: 0,
      entityTypeId: Number(ENTITIES_ENUM.SPEAKERS),
      fkResidenceCountryId: v.fkResidenceCountryId!,
      countryCode: String(v.countryCode!),
      speciality: v.speciality!,
      personalPhotoId: v.personalPhotoId ?? null,
      bio: v.bio!,
      licenseDocId: v.licenseDocId ?? null,
      hasOldActivitiesAsSpeaker: !!v.hasOldActivitiesAsSpeaker,
      isEmailVerified: false,
      fkNationalityId: registerSpeakerPool.userProfile?.nationality?.id ?? null,
      fkGenderId: registerSpeakerPool.userProfile?.gender?.id ?? null,
      fkEducationLevelId: registerSpeakerPool.userProfile?.educationLevel?.id ?? null,
      fkCityId: registerSpeakerPool.userProfile?.city?.id ?? null,
      fkRegionId: registerSpeakerPool.userProfile?.region?.id ?? null,
      fullNameAr: registerSpeakerPool.userProfile?.fullNameAr ?? null,
      fullNameEn: registerSpeakerPool.userProfile?.fullNameEn ?? null,
      ssn: registerSpeakerPool.userProfile?.nationalId ?? null,
      birthDate: registerSpeakerPool.userProfile?.birthDate ?? null,
      email: registerSpeakerPool.userProfile?.email ?? null,
      phone: registerSpeakerPool.userProfile?.phoneNumber ?? null,
      rulesAndTermsAcceptance: false,
      speakerEvents: v.hasOldActivitiesAsSpeaker ? recentSpeakerEvents : [],
    };
  }

  static mapToSpeakerEventModel(eventForm: FormGroup): WriteSpeakerEventModel {

    const v = eventForm.getRawValue();
    const issueDateIso = (v.issueDate! as Date).toISOString();
    return {
      id: 0,
      fkEconomicSectionId: v.fkEconomicSectionId!,
      fkClassificationGroupId: v.fkClassificationGroupId!,
      fkCategoryId: v.fkCategoryId!,
      name: v.name!,
      fkServiceId: v.fkServiceId!,
      fkCountryId: v.fkCountryId!,
      issueDate: issueDateIso,
      description: v.description,
    }
  }
}
