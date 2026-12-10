export interface WriteGovernmentalModel {
  subTypeId?: number | null;
  entityTypeId?: number | null;

  /** تصنيف الجهة */
  organizationCategory: string;

  /** اسم الجهة */
  name: string;

  /** صندوق البريد */
  mailbox: string;

  /** الهاتف */
  phone: string;

  /** الفاكس */
  faxCode: string;

  /** البريد الالكتروني للجهة */
  email: string;

  /** رقم المبني */
  buildingNumber: string;

  /** الرمز البريدي */
  mailboxCode: string;

  /** الحي */
  destrict: string;

  /** الشارع */
  street: string;

  /** المدينة */
  city: string;

  /** الرقم الفرعي */
  subNumber: string;

  /** العنوان المختصر */
  shortAddress: string;

  /** الموقع الالكتروني */
  websiteUrl?: string | null;

  /** الموافقة */
  rulesAndTermsAcceptance: boolean;

  authorizationLetterAttachmentDocId: string;
}
