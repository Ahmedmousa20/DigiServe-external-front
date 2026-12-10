import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { Observable } from 'rxjs';
import { EntityAccountsSharedMainData } from '../entity-accounts-shared-model/entity-accounts-shared-main-data';
import { EntityAccountsSharedEmail } from '../entity-accounts-shared-model/entity-accounts-shared-email';
import { EntityAccountsSharedAcceptanceData } from '../entity-accounts-shared-model/entity-accounts-shared-acceptance';
import { EntityAccountsSharedLocation } from '../entity-accounts-shared-model/entity-accounts-shared-location';
import { EntitySharedAccountData } from '../entity-accounts-shared-model/entity-accounts-shared-account-data';
import { CharitableOrgnizationInterceptor } from '@core/interceptors/model-interceptors/auth/charitable-orgnization.interceptor';
import { CharitableOrgnizationService } from '@core/services/auth/charitable-organization.service';

const { send, receive } = new CharitableOrgnizationInterceptor();
@InterceptModel({ send, receive })
export class CharitableOrganization extends BaseCrudModel<
  CharitableOrganization,
  CharitableOrgnizationService
> {
  $$__service_name__$$: string = 'CharitableOrgnizationService';

  declare registrationDataModel: EntityAccountsSharedMainData;
  declare locationDataModel: EntityAccountsSharedLocation;
  declare accountDataModel: EntitySharedAccountData;
  declare verifyDataModel: EntityAccountsSharedEmail;
  declare acceptanceDataModel: EntityAccountsSharedAcceptanceData;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  /**
   * Update is keyed by linkedAccountId (stored on `id` in edit mode) and hits
   * PUT {base}/{linkedAccountId} instead of the default PUT {base}.
   */
  override update(): Observable<CharitableOrganization> {
    return this.$$getService$$<CharitableOrgnizationService>().updateByLinkedAccount(
      this.id as unknown as number,
      this as unknown as CharitableOrganization
    );
  }

  buildForm() {
    if (!this.registrationDataModel) {
      this.registrationDataModel = new EntityAccountsSharedMainData();
    }

    if (!this.accountDataModel) {
      this.accountDataModel = new EntitySharedAccountData();
    }
    if (!this.locationDataModel) {
      this.locationDataModel = new EntityAccountsSharedLocation();
    }

    if (!this.verifyDataModel) {
      this.verifyDataModel = new EntityAccountsSharedEmail();
    }

    if (!this.acceptanceDataModel) {
      this.acceptanceDataModel = new EntityAccountsSharedAcceptanceData();
    }

    return {
      'registration-data': this.registrationDataModel.buildForm(),
      'location-data': this.locationDataModel.buildForm(),
      'account-data': this.accountDataModel.buildForm(),
      'email-data': this.verifyDataModel.buildForm(),
      'acceptance-data': this.acceptanceDataModel.buildForm(),
    };
  }
}
