import { Category } from "../../category/category";
import { EconomicSection } from "../../economic-section/economic-section";
import { Lookup, Service } from "../internship-details";
import { ClassificationGroup } from "./classification-group";
import { MeetingRequestCategoryAndAddress } from "./meeting-request-category-and-address";

export class MeetingRequestCategoryAndAddressReadModel extends MeetingRequestCategoryAndAddress {
  declare service: Service;
  declare economicSection: EconomicSection;
  declare group: ClassificationGroup;
  declare category: Category;
  declare activeParticipant: Lookup;
  declare levelOfMediaCoveragesSepratedByComma: Lookup;
  declare participantType: Lookup;
  declare internshipType: Lookup;
  declare professionalAccreditationNumber: string | null;
  constructor() {
    super();
  }
}
