export class MeetingRequestOwnerData {
  declare isGovernmentAgency: boolean;
  declare insideTheKingdom: boolean;

  declare unifiedNumber: string;
  declare attachmentUrl: string;

  declare fkEventManagerId: number;

  declare ownerName: string;
  declare commercialActivityName: string;
  declare officialAssigneeName: string;

  declare email: string;
  declare phoneNumber: string;

  constructor() {
    this.isGovernmentAgency = false;
    this.insideTheKingdom = false;

    this.unifiedNumber = '';
    this.attachmentUrl = '';

    this.fkEventManagerId = 0;

    this.ownerName = '';
    this.commercialActivityName = '';
    this.officialAssigneeName = '';

    this.email = '';
    this.phoneNumber = '';
  }
}
