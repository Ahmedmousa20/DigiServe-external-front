import { SummitExternalSpeakerModel } from './summit-shared-external-speaker';

interface SpeakerColumn {
  field: keyof SummitExternalSpeakerModel;
  label: string;
  headers: readonly string[];
}

/** Speaker columns in the order used by the approved workbook (blank column X is omitted). */
export const SUMMIT_SPEAKER_COLUMNS = [
  { field: 'firstName', label: 'SUMMIT.FIRST_NAME', headers: ['الإسم الأول', 'First Name'] },
  { field: 'secondName', label: 'SUMMIT.SECOND_NAME', headers: ['إسم الأب', 'Father Name'] },
  { field: 'thirdName', label: 'SUMMIT.THIRD_NAME', headers: ['اسم الجد', 'Grandfather Name'] },
  { field: 'lastName', label: 'SUMMIT.LAST_NAME', headers: ['اسم العائلة', 'Family Name'] },
  {
    field: 'nationality',
    label: 'SUMMIT.NATIONALITY',
    headers: ['الجنسية', 'الجنسية(مثال>سعودي)', 'Nationality (e.g. Saudi)'],
  },
  {
    field: 'documentNumber',
    label: 'SUMMIT.DOCUMENT_NUMBER',
    headers: ['رقم الإقامة|الهوية', 'ID | Iqama Number'],
  },
  {
    field: 'documentType',
    label: 'SUMMIT.DOCUMENT_TYPE',
    headers: [
      'نوع البطاقة',
      'نوع البطاقة(مثال>هوية وطنية - جواز سفر - اقامة)',
      'Card Type (e.g. National ID, Passport, Residency)',
    ],
  },
  {
    field: 'dateOfBirthHijri',
    label: 'SUMMIT.DATE_OF_BIRTH_HIJRI',
    headers: ['تاريخ الميلاد بالهجري', 'Date of Birth (Hijri)'],
  },
  {
    field: 'gender',
    label: 'SUMMIT.GENDER',
    headers: ['الجنس', 'الجنس(مثال>ذكر - أنثى)', 'Gender (e.g. Male, Female)'],
  },
  {
    field: 'academicQualifications',
    label: 'SUMMIT.ACADEMIC_QUALIFICATIONS',
    headers: ['المؤهلات العلمية', 'Academic Qualifications'],
  },
  { field: 'workplace', label: 'SUMMIT.WORKPLACE', headers: ['مكان العمل', 'Workplace'] },
  { field: 'jobTitle', label: 'SUMMIT.JOB_TITLE', headers: ['المسمى الوظيفي', 'Job Title'] },
  { field: 'phoneNumber', label: 'SUMMIT.PHONE_NUMBER', headers: ['رقم الهاتف', 'Phone Number'] },
  {
    field: 'mobileNumber',
    label: 'SUMMIT.MOBILE_NUMBER',
    headers: ['رقم الجوال', 'Mobile Number'],
  },
  {
    field: 'countryCode',
    label: 'SUMMIT.COUNTRY_CODE',
    headers: ['رمز الدولة', 'رمز الدولة(مثال>+966)', 'Country Code (e.g. +966)'],
  },
  {
    field: 'countryOfResidence',
    label: 'SUMMIT.COUNTRY_OF_RESIDENCE',
    headers: [
      'بلد الإقامة',
      'بلد الإقامة(مثال>السعودية)',
      'Country of Residence (e.g. Saudi Arabia)',
    ],
  },
  { field: 'region', label: 'SUMMIT.REGION', headers: ['المنطقة', 'Region'] },
  { field: 'city', label: 'SUMMIT.CITY', headers: ['المدينة', 'City'] },
  { field: 'district', label: 'SUMMIT.DISTRICT', headers: ['الحي', 'District'] },
  { field: 'street', label: 'SUMMIT.STREET', headers: ['الشارع', 'Street'] },
  {
    field: 'buildingNumber',
    label: 'SUMMIT.BUILDING_NUMBER',
    headers: ['رقم المبنى', 'Building Number'],
  },
  { field: 'postalCode', label: 'SUMMIT.POSTAL_CODE', headers: ['الرمز البريدي', 'Postal Code'] },
  {
    field: 'additionalNumber',
    label: 'SUMMIT.ADDITIONAL_NUMBER',
    headers: ['الرقم الإضافي', 'Additional Number'],
  },
  { field: 'notes', label: 'SUMMIT.SPEAKER_NOTES', headers: ['ملاحظات', 'Notes'] },
  { field: 'email', label: 'SUMMIT.EMAIL', headers: ['البريد الالكتروني', 'Email'] },
  { field: 'twitter', label: 'SUMMIT.TWITTER', headers: ['تويتر', 'Twitter'] },
  { field: 'facebook', label: 'SUMMIT.FACEBOOK', headers: ['فيس بوك', 'Facebook'] },
  { field: 'otherSocialMedia', label: 'SUMMIT.OTHER_SOCIAL_MEDIA', headers: ['أخرى', 'Other'] },
] as const satisfies readonly SpeakerColumn[];
