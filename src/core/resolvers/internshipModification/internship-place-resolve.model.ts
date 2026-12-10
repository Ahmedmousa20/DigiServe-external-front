// models/workshop-place-resolve.model.ts

import { LookupTypeModel } from "@/features/lookups/base-lookup-model";
import { InternshipDetails } from "@shared/models/features/internship/internship-details";
import { InternshipModificationDetails } from "@shared/models/features/internship/Modification/internshipModification-details";


export interface InternshipPlaceResolveResult {
  // في حالة create
  internshipDetails?: InternshipDetails | null;
  baseInternshipDetails?: InternshipDetails | null;
  // في حالة update
  internshipModificationDetails?: InternshipModificationDetails;

  // lookup data مشتركة
  regions: LookupTypeModel[];
  permenantPlace: any[];
  temporaryPlace: any[];

  // lookup data معتمدة على region/city/location من الـ details
  cities: LookupTypeModel[];
  capabilitiesHeadquarters: any[];
  halls: any[];
}
