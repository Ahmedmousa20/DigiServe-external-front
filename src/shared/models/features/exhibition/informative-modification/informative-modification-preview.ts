import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { InterceptModel } from 'cast-response';
import { InformativeDateModel } from './informative-date-model';
import { InformativePlaceModel } from './informative-place-model';
import { FormBuilder } from '@angular/forms';
import { InformativeModificationInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-modification.interceptor';
import { Service } from '../../Master/Service/service';
import { userProfile } from '../../Login/Profile';
import { Invoice } from '@features/payment/invoice';
import { InformativeModificationModel } from './informative-modification-model';
const { send, receive } = new InformativeModificationInterceptor();

@InterceptModel({ send, receive })
export class InformativeModificationPreview {
  declare informativeModificationModel: InformativeModificationModel;
  // Root modification fields
  id!: number;
  declare informativeId: number;
  declare nameAr: string;
  declare nameEn: string;
  declare serviceNameEn: string;
  declare serviceNameAr: string;
  declare statusNameEn: string;
  declare statusNameAr: string;
  declare requestNumber: string;
  declare fkServiceId: number;
  declare service: Service;
  declare creationUser: userProfile;
  declare durationDays: number;
  declare assigneeName: string;
  declare assigneeNameAr: string;
  declare invoice: Invoice | null;

  // ❗ ADD THESE TWO PROPERTIES
  declare informativeDateModel: InformativeDateModel;
  declare informativePlaceModel: InformativePlaceModel;

  constructor() {
    // initialize sub-models
    this.informativeDateModel = new InformativeDateModel();
    this.informativePlaceModel = new InformativePlaceModel();
  }

  buildForm(fb: FormBuilder) {
    const { nameAr, nameEn, serviceNameEn, serviceNameAr, fkServiceId } = this;

    return {
      nameAr: [nameAr],
      nameEn: [nameEn],
      serviceNameEn: [serviceNameEn],
      fkServiceId: [fkServiceId],
      serviceNameAr: [serviceNameAr],

      isDateChanged: [false],
      isPlaceChanged: [false],

      municipalLicenseDocId: [null],
      siteOwnerApprovalDocId: [null],
      eventLayoutDocId: [null],

      // now these are valid
      informativeDateModel: fb.group(this.informativeDateModel.buildForm()),
      informativePlaceModel: fb.group(this.informativePlaceModel.buildForm()),
    };
  }
}
