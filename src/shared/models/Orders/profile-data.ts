import { AddressData } from './address-data';
import { CapabilitiesHeadquarterMainData } from './capabilities-headquarter-main-data';
import { CompanyMainData } from './company-main-data';
import { HeaderData } from './header-data';
import { SpeakerMainData } from './speaker-main-data';
import { SpeakerPastEventData } from './speaker-past-event-data';
import { GovernmentMainData } from './government-main-data';
import { AvailableServices } from './available-services';
import { InvoiceData } from './invoice-data';
import { ProfessionalScientificHealthAssociationMainData } from './professional-scientific-profile-main-data';
import { TrainingCenterMainData } from './TrainingCenterMainData';
import { CharitableOrganizationMainData } from './charitable-organization-account';

export class ProfileData {
  requestNumber?: number;
  entityTypeId?: number;
  declare arDocId?: string;
  declare enDocId?: string;
  headerData?: HeaderData;
  companyMainData?: CompanyMainData;
  speakerMainData?: SpeakerMainData;
  capabilitiesHeadquarterMainData?: CapabilitiesHeadquarterMainData;
  professionalScientificHealthAssociationMainData?: ProfessionalScientificHealthAssociationMainData;
  trainingCenterMainData?: TrainingCenterMainData;
  charitableOrganizationMainData?: CharitableOrganizationMainData;
  addressData?: AddressData;
  speakerPastEvents?: SpeakerPastEventData[];
  governmentMainData?: GovernmentMainData;
  availableServices?: AvailableServices[];
  invoiceData?: InvoiceData;
}
