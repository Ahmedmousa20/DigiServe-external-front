import { SpeakerInterceptor } from '@core/interceptors/model-interceptors/lecture/new/forms/speaker.interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new SpeakerInterceptor();

@InterceptModel({ send, receive })
export class Speaker {
  declare fullNameAr?: string;
  declare fkNationalityId?: number;
  declare fkDocumentTypeId?: number;
  declare fkCountryId?: number;
  declare documentNumber?: string;
  declare documentTypeAr?: string;
  declare documentTypeEn?: string;
  declare documentType?: string;
  declare countryCodeNumber?: string;
  declare nationality?: string;
  declare nationalityAr?: string;
  declare nationalityEn?: string;
  declare countryName?: string;
  declare phoneNumber?: string;
  declare email?: string;
  declare internalSpeakerId?: number;
  declare isExternalSpeaker?: boolean;

  buildForm() {
    const {
      fullNameAr,
      fkNationalityId,
      fkDocumentTypeId,
      fkCountryId,
      countryCodeNumber,
      documentNumber,
      phoneNumber,
      email,
      internalSpeakerId,
      isExternalSpeaker,
      nationality,
      countryName,
      documentType,
    } = this;
    return {
      fullNameAr: [fullNameAr || null],
      fkNationalityId: [fkNationalityId || null],
      fkDocumentTypeId: [fkDocumentTypeId || null],
      fkCountryId: [fkCountryId || null],
      countryCodeNumber: [countryCodeNumber || null],
      documentNumber: [documentNumber || null],
      phoneNumber: [phoneNumber || null],
      email: [email || null],
      internalSpeakerId: [internalSpeakerId || null],
      isExternalSpeaker: [isExternalSpeaker || true],
      nationality: [nationality || null],
      countryName: [countryName || null],
      documentType: [documentType || null],
    };
  }
}
