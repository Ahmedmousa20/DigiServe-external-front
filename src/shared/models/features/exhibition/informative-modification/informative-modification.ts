import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { InterceptModel } from 'cast-response';
import { InformativeDateModel } from './informative-date-model';
import { InformativePlaceModel } from './informative-place-model';
import { FormBuilder } from '@angular/forms';
import { InformativeModificationInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-modification.interceptor';
import { Service } from '../../Master/Service/service';
import { userProfile } from '../../Login/Profile';

const { send, receive } = new InformativeModificationInterceptor();

@InterceptModel({ send, receive })
export class InformativeModification extends BaseCrudModel<
  InformativeModification,
  InformativeModificationService
> {
  $$__service_name__$$: string = 'InformativeModificationService';

  // Root modification fields
  declare informativeId: number;
  declare nameAr: string;
  declare nameEn: string;
  declare serviceNameEn: string;
  declare serviceNameAr: string;
  declare requestNumber: string;
  declare fkServiceId: number;
  declare service?: Service;
  declare isPlaceChanged: boolean;
  declare isDateChanged?: boolean;

  // ADD THESE TWO PROPERTIES
  declare informativeDateModel: InformativeDateModel;
  declare informativePlaceModel: InformativePlaceModel;

  constructor() {
    super();
    // initialize sub-models
    this.informativeDateModel = new InformativeDateModel();
    this.informativePlaceModel = new InformativePlaceModel();
  }

  buildForm(fb: FormBuilder) {
    const {
      nameAr,
      nameEn,
      serviceNameEn,
      serviceNameAr,
      fkServiceId,
      isPlaceChanged,
      isDateChanged,
    } = this;

    return {
      nameAr: [nameAr],
      nameEn: [nameEn],
      serviceNameEn: [serviceNameEn],
      fkServiceId: [fkServiceId],
      serviceNameAr: [serviceNameAr],

      isPlaceChanged: [isPlaceChanged],
      isDateChanged: [isDateChanged],

      // now these are valid
      informativeDateModel: fb.group(this.informativeDateModel.buildForm()),
      informativePlaceModel: fb.group(this.informativePlaceModel.buildForm()),
    };
  }
}
