import { ServiceFees } from "@core/services/SystemSettings/system-settings.service";
import { LookupTypeModel } from "@features/lookups/base-lookup-model";
import { Forum } from "@shared/models/features/summit/forum/forum";
import { SystemSettings } from "@shared/models/features/SystemSettings/SystemSettings";
export interface ForumResolverData {
  summitMainData: Forum | null;
  draft: any | null;
  targetGroup: LookupTypeModel[];
  participatingEntities: LookupTypeModel[];
  payment: LookupTypeModel[];
  region: LookupTypeModel[];
  levelMediaCoverage: LookupTypeModel[];
  copyForum: Forum | null;
  forumSettings: SystemSettings[];
  ecnomicSection: any[];
  country: LookupTypeModel[];
  city: LookupTypeModel[];
  updateSummitModification: Forum | null;
  paymentFees: ServiceFees;
}
