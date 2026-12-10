import { Validators } from '@angular/forms';
import { CancellationGeneralDataInterceptor } from '@core/interceptors/model-interceptors/Internship/Cancellation/CancellationGeneralData.interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { InterceptModel } from 'cast-response';

const { send, receive } = new CancellationGeneralDataInterceptor();
@InterceptModel({ send, receive })
export class CancellationGeneralDataModel {
  requestNumber = null;
  shortName = null;
  nameAr = null;
  nameEn = null;
  parentRequestNumber = null;
  cancellationReason = null;
  declare attachmentUrl : string ;
  fKServiceId = null;
  buildForm() {
    const {
      requestNumber,
      parentRequestNumber,
      cancellationReason,
      attachmentUrl,
      fKServiceId,
      shortName,
      nameAr,
      nameEn,
    } = this;
    return {
      requestNumber: [requestNumber],
      parentRequestNumber: [parentRequestNumber],
      cancellationReason: [
        cancellationReason,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      attachmentUrl: [attachmentUrl],
      fKServiceId: [fKServiceId],
      shortName: [shortName],
      nameAr: [nameAr],
      nameEn: [nameEn],
    };
  }
}
