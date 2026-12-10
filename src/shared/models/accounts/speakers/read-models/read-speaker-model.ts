import { LookupModel } from "@shared/models/features/lookups/lookup";
import { ReadSpeakerEventModel } from "./read-speaker-event-model";
import { WriteSpeakerModel } from "../write-models/write-speaker-model";

export interface ReadSpeakerModel extends WriteSpeakerModel {
  userProfileId: number;

  /** الجنسية */
  nationality?: LookupModel | null;

  /** الجنس */
  gender?: LookupModel | null;

  /** مستوي التعليم */
  educationLevel?: LookupModel | null;

  /** المدينة */
  city?: LookupModel | null;

  /** المنطقة */
  region?: LookupModel | null;

  /** بلد الاقامة */
  residenceCountry?: LookupModel | null;

  speakerEvents?: ReadSpeakerEventModel[] | null;
}
