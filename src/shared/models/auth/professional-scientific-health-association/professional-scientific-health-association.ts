import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { Observable } from 'rxjs';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { HostingVenueInterceptor } from '@core/interceptors/model-interceptors/auth/hosting-venue.interceptor';
import { ProfessionalScientificHealthAssociationInterceptor } from '@core/interceptors/model-interceptors/auth/professional-scientific-health-association.interceptor';
import { ProfessionalScientificHealthAssociationService } from '@core/services/auth/professional-scientific.service';
import { EntityAccountsSharedMainData } from '../entity-accounts-shared-model/entity-accounts-shared-main-data';
import { EntityAccountsSharedEmail } from '../entity-accounts-shared-model/entity-accounts-shared-email';
import { EntityAccountsSharedAcceptanceData } from '../entity-accounts-shared-model/entity-accounts-shared-acceptance';
import { EntityAccountsSharedLocation } from '../entity-accounts-shared-model/entity-accounts-shared-location';
import { EntitySharedAccountData } from '../entity-accounts-shared-model/entity-accounts-shared-account-data';

const { send, receive } = new ProfessionalScientificHealthAssociationInterceptor();
@InterceptModel({ send, receive })
export class ProfessionalScientificHealthAssociation extends BaseCrudModel<
  ProfessionalScientificHealthAssociation,
  ProfessionalScientificHealthAssociationService
> {
  $$__service_name__$$: string = 'ProfessionalScientificHealthAssociationService';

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
  override update(): Observable<ProfessionalScientificHealthAssociation> {
    return this.$$getService$$<ProfessionalScientificHealthAssociationService>().updateByLinkedAccount(
      this.id as unknown as number,
      this as unknown as ProfessionalScientificHealthAssociation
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
