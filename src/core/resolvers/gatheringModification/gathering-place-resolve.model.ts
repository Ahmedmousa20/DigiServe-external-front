// models/gathering-place-resolve.model.ts

import { LookupTypeModel } from "@/features/lookups/base-lookup-model";
import { GatheringModificationDetails } from "@shared/models/features/gathering/Modification/gatheringModification-details";
import { GatheringDetails } from "@shared/models/features/gathering/gathering-details";


export interface GatheringPlaceResolveResult {
  // في حالة create
  gatheringDetails?: GatheringDetails | null;

  // في حالة update
  gatheringModificationDetails?: GatheringModificationDetails;

  // lookup data مشتركة
  regions: LookupTypeModel[];
  permenantPlace: any[];
  temporaryPlace: any[];

  // lookup data معتمدة على region/city/location من الـ details
  cities: LookupTypeModel[];
  capabilitiesHeadquarters: any[];
  halls: any[];
}