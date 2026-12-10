import { Category } from "@shared/models/features/category/category";
import { EconomicSection } from "@shared/models/features/economic-section/economic-section";
import { ClassificationGroup } from "@shared/models/features/internship/internship/classification-group";
import { LookupModel } from "@shared/models/features/lookups/lookup";
import { Service } from "@shared/models/features/workshop/workshop-details";
import { WriteSpeakerEventModel } from "../write-models/write-speaker-event-model";

export interface ReadSpeakerEventModel extends WriteSpeakerEventModel {
  /** القسم */
  economicSection?: EconomicSection | null;

  /** المجموعة */
  classificationGroup?: ClassificationGroup | null;

  /** الفئة */
  category?: Category | null;

  /** نوع الفعالية */
  service?: Service | null;

  /** دولة انعقاد الفعالية */
  city?: LookupModel | null;
}
