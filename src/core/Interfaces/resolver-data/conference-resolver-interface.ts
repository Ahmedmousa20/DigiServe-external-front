import { ServiceFees } from "@core/services/SystemSettings/system-settings.service";
import { LookupTypeModel } from "@features/lookups/base-lookup-model";
import { Conference } from "@shared/models/features/summit/conference/conference";
import { SystemSettings } from "@shared/models/features/SystemSettings/SystemSettings";
export interface ConferenceResolverData {
  summitMainData: Conference | null;
  draft: any | null;
  targetGroup: LookupTypeModel[];
  participatingEntities: LookupTypeModel[];
  payment: LookupTypeModel[];
  region: LookupTypeModel[];
  levelMediaCoverage: LookupTypeModel[];
  copyConference: Conference | null;
  conferenceSettings: SystemSettings[];
  ecnomicSection: any[];
  country: LookupTypeModel[];
  city: LookupTypeModel[];
  updateSummitModification: Conference | null;
  paymentFees: ServiceFees;
}
