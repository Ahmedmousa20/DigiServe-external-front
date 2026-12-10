import { WriteSpeakerInterceptor } from "@core/interceptors/model-interceptors/accounts/speakers/write-speaker.interceptor";
import { WriteSpeakerEventModel } from "./write-speaker-event-model";
import { InterceptModel } from "cast-response";
import { ENTITIES_ENUM } from "@core/enums/entities-enum";


@InterceptModel(new WriteSpeakerInterceptor())
export class WriteSpeakerModel {
  id!: number;
  entityTypeId: number = ENTITIES_ENUM.SPEAKERS;
  fullNameAr?: string | null;
  fullNameEn?: string | null;

  /** رقم بطاقة الاحوال */
  ssn?: string | null;

  /** تاريخ الميلاد */
  birthDate?: string | Date | null; // DateTime -> ISO string (e.g. "2026-02-10T00:00:00Z")

  /** الجنسية بالعربية */
  fkNationalityId?: number | null;

  /** الجنس */
  fkGenderId?: number | null;

  /** مستوي التعليم */
  fkEducationLevelId?: number | null;

  /** البريد الالكتروني */
  email?: string | null;

  isEmailVerified!: boolean;

  /** المدينة */
  fkCityId?: number | null;

  /** المنطقة */
  fkRegionId?: number | null;

  /** بلد الاقامة */
  fkResidenceCountryId!: number;

  /** رمز الدولة */
  countryCode?: string | null; // [StringLength(5)]

  /** التخصص */
  speciality?: string | null;

  /** الصورة الشخصية */
  personalPhotoId?: string | null;

  /** نبذة تعريفية */
  bio?: string | null; // [StringLength(250)]

  /** سجل تجاري او وثيقة تثبت ترخيص المهنة */
  licenseDocId?: string | null;

  /** رقم الهاتف */
  phone?: string | null;

  /** هل سبق وتم المشاركة بفعاليات سابقة */
  hasOldActivitiesAsSpeaker!: boolean;
  rulesAndTermsAcceptance!: boolean;

  speakerEvents?: WriteSpeakerEventModel[] | null;
}


/*


const { send, receive } = new InternshipModificationSummaryInterceptor();

@InterceptModel({ send, receive })
export class InternshipModificationSummaryReadModel extends BaseCrudModel<
  InternshipModificationSummaryReadModel,
  any
> {
  override $$__service_name__$$: string = 'InternshipModificationSummaryService';
  declare id: number;

  // MAIN workshop request number (the parent)
  declare requestNumber: string;
  declare licenceNumber: number;

  declare baseRequest: InternshipModificationBaseRequestReadModel;
  declare modification: InternshipModificationReadModel;
  declare totalAttendees?: number;
  // keep compatibility for component usage
  get applicationInbox(): any {
    return this.modification?.applicationInbox;
  }



buildForm() {
  const mod = this.modification;

  return {
    controls: {
      nameAr: [
        mod?.nameAr,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('AR_NUM'),
        ],
      ],
      nameEn: [
        mod?.nameEn,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUM'),
        ],
      ],
      shortName: [
        mod?.shortName,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],

      // docs (same control names you already use in HTML)
      generalEventPlanDocId: [mod?.generalEventPlanDocId ? [mod.generalEventPlanDocId] : [], []],
      bookingAttachmentDocId: [mod?.bookingAttachmentDocId ? [mod.bookingAttachmentDocId] : [], []],
    },
  };
}
}


*/
