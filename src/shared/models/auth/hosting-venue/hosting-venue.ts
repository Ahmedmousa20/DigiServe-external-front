import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { Observable } from 'rxjs';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { HostingVenueRegistrationData } from './forms/hosting-venue-registration-data';
import { HostingVenueLocation } from './forms/hosting-venue-location';
import { HostingVenueAccountData } from './forms/hosting-venue-account-data';
import { HostingVenueHalls } from './forms/hosting-venue-halls';
import { HostingVenueAcceptanceData } from './forms/hosting-venue-acceptance';
import { HostingVenueService } from '@core/services/auth/hosting-venue.service';
import { HostingVenueInterceptor } from '@core/interceptors/model-interceptors/auth/hosting-venue.interceptor';
import { HostingVenueEmail } from './forms/hosting-venue-email';


const { send, receive } = new HostingVenueInterceptor();
@InterceptModel({ send, receive })
export class HostingVenue extends BaseCrudModel<
  HostingVenue,
  HostingVenueService
> {
  $$__service_name__$$: string = 'HostingVenueService';

  declare registrationDataModel: HostingVenueRegistrationData;
  declare locationDataModel: HostingVenueLocation;
  declare accountDataModel: HostingVenueAccountData;
  declare hallsDataModel: HostingVenueHalls;
  declare verifyDataModel: HostingVenueEmail;
  declare acceptanceDataModel: HostingVenueAcceptanceData;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  /**
   * Update is keyed by linkedAccountId (stored on `id` in edit mode) and hits
   * PUT {base}/{linkedAccountId} instead of the default PUT {base}.
   */
  override update(): Observable<HostingVenue> {
    return this.$$getService$$<HostingVenueService>().updateByLinkedAccount(
      this.id as unknown as number,
      this as unknown as HostingVenue
    );
  }

  buildForm() {
    if (!this.registrationDataModel) {
      this.registrationDataModel = new HostingVenueRegistrationData();
    }

    if (!this.locationDataModel) {
      this.locationDataModel = new HostingVenueLocation();
    }

    if (!this.accountDataModel) {
      this.accountDataModel = new HostingVenueAccountData();
    }

    if (!this.hallsDataModel) {
      this.hallsDataModel = new HostingVenueHalls();
    }
      if (!this.verifyDataModel) {
        this.verifyDataModel = new HostingVenueEmail();
      }

    if (!this.acceptanceDataModel) {
      this.acceptanceDataModel = new HostingVenueAcceptanceData();
    }


    return {
      'registration-data': this.registrationDataModel.buildForm(),
      'location-data': this.locationDataModel.buildForm(),
      'account-data': this.accountDataModel.buildForm(),
      'halls-data': this.hallsDataModel.buildForm(),
      'email-data': this.verifyDataModel.buildForm(),
      'acceptance-data': this.acceptanceDataModel.buildForm()
    };
  }
}
