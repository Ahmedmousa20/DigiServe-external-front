export class MeetingRequestCategoryAndAddress {
  declare fkEconomicSectionId: number;
  declare fkGroupId: number;
  declare fkCategoryId: number;
  declare fkActiveParticipantId: number | null;
  declare activeParticipantName: string | null;

  declare description: string;
  declare localAttendeesNumber: number;
  declare internationalAttendeesNumber: number;

  declare issueDateGregorian: string;
  declare dueDateGregorian: string;

  declare issueDateHijri: string | null;
  declare dueDateHijri: string | null;

  declare issueAppointment: string | null; // Time-only field (moved from meetingRequestDataModel)
  declare dueAppointment: string | null;   // Time-only field (moved from meetingRequestDataModel)

  declare levelOfMmediaCoverageIds: number[];
  declare fkParticipantTypeId: number;

  declare creationDate :Date;


  constructor() {
    this.fkEconomicSectionId = 0;
    this.fkGroupId = 0;
    this.fkCategoryId = 0;
    this.fkActiveParticipantId = null;
    this.activeParticipantName = null;

    this.description = '';
    this.localAttendeesNumber = 0;
    this.internationalAttendeesNumber = 0;

    this.issueDateGregorian = new Date().toISOString();
    this.dueDateGregorian = new Date().toISOString();

    this.issueDateHijri = null;
    this.dueDateHijri = null;

    this.issueAppointment = null;
    this.dueAppointment = null;

    this.levelOfMmediaCoverageIds = [];
    this.fkParticipantTypeId = 0;
  }
}
