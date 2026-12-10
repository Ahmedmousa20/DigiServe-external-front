import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { LinkedAccountInterceptor } from '@core/interceptors/model-interceptors/Orders/linkedAccount.interceptor';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { InterceptModel } from "cast-response";
import { CompanyModel } from "../features/Login/Profile";

export class EntityTypeModel {
  declare id: number;
  declare name: string;
  declare nameAr: string;
  declare link: string;
  declare isActive: boolean;
  declare creationDate: string;
  declare creationUserId: number | null;
  declare lastUpdateDate: string | null;
  declare lastUpdateUserId: number | null;
}

const { send, receive } = new LinkedAccountInterceptor();

export class StatusModel {
  declare id: number;
  declare name: string
  declare nameAr: string;
}
@InterceptModel({ send, receive })
export class LinkedAccount extends BaseCrudModel<LinkedAccount, LinkedAccountService> {

  override $$__service_name__$$: string = 'LinkedAccountService';

  declare entityTypeId: number;
  declare companyId: number;
  declare userProfileId: number;
  declare statusId: number;
  declare number: string;
  declare nameAr: string;
  declare managerPhoneNumber: string;
  declare name: string;
  declare email: string;
  declare requestId: string;

  declare id: number;
  declare creationDate: string;
  declare creationUserId: number;
  declare lastUpdateDate: string;
  declare lastUpdateUserId: number;
  declare requestNumber: string;

  declare entityType: EntityTypeModel | null;
  declare status: StatusModel
  declare invoice: any;
  declare registrationFee?: number;
  declare cancelLinkedAccountNote: string | null;
  buildForm() {

  }
}


