import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';

export interface ApplicationInboxRequestStatus {
  id: number;
  nameAr: string;
  nameEn: string;
  value: APPLICATION_STATUS_ENUM;
}
