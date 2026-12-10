import { SharedSummitEventDetails } from "../../summit-shared-model/summit-shared-event-details";

export class ForumModificationEventDetails extends SharedSummitEventDetails {

    declare localAttendeesNumber: number;
    declare internationalAttendeesNumber: number;
}