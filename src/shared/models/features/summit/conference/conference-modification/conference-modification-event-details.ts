import { SharedSummitEventDetails } from "../../summit-shared-model/summit-shared-event-details";

export class ConferenceModificationEventDetails extends SharedSummitEventDetails {

    declare localAttendeesNumber: number;
    declare internationalAttendeesNumber: number;
}