export class MeetingRequestData{
  declare nameEn: string;
  declare nameAr: string;
  declare shortName: string | null;
  // Time fields moved to MeetingRequestCategoryAndAddress

  declare issueDateHijri: string;
  declare dueDateHijri: string;

  constructor() {
    this.nameEn = '';
    this.nameAr = '';
    this.shortName = null;
    // Time fields moved to MeetingRequestCategoryAndAddress

    this.issueDateHijri = '';
    this.dueDateHijri = '';
  }
}
