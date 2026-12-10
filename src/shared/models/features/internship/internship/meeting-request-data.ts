export class MeetingRequestData{
  declare nameEn: string;
  declare nameAr: string;
  declare shortName: string | null;

  declare issueAppointment: string;
  declare dueAppointment: string;

  declare issueDateHijri: string;
  declare dueDateHijri: string;

  constructor() {
    this.nameEn = '';
    this.nameAr = '';
    this.shortName = null;

    this.issueAppointment = '';
    this.dueAppointment = '';

    this.issueDateHijri = '';
    this.dueDateHijri = '';
  }
}
