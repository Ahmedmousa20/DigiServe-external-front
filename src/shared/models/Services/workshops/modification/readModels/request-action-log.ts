

import { EnumValue } from '@shared/models/shared/shared-models/process/enum-value';
import { RequestActionLogUserDto } from './request-action-log-user';





export class RequestActionLog {
  declare id: number;

  declare fkStatusId: number;
  declare creationDate: string;

  declare actionType: EnumValue | null;
  declare eventType: EnumValue | null;

  declare status: EnumValue | null;

  declare requestNumber: string;
  declare applicationNumber: string;
  declare creationUserRole: string;
  declare roleNameEn: string | null;

  declare jsonValue: string;

  declare fkApplicantUserId: string;
  declare fkCreationUserId: string;

  declare creationUser: RequestActionLogUserDto | null;

  declare internalMessage: string;
  declare externalMessage: string;
}
