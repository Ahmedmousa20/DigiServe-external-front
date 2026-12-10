export class ApplicationInboxRequestFilter {
  requestNumber?: string | null;
  declare applicationNumber: string;
  creationDateFrom?: Date | null;
  creationDateTo?: Date | null;
  serviceName?: string | null;
  statusName?: string | null;
  declare processNameAr: string;
  declare processNameEn: string;
  declare fkStatusId: number | null;
  declare fkServiceId: number | null;
  declare ProcessId: number | null;
  creationUserId?: number | null;
}
