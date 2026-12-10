export class CharitableOrganizationMainData {
  charitableOrganizationUnionNumber?: string;
  charitableOrganizationActivityCommercialType?: string;
  charitableOrganizationActivityCommercialTypeAr?: string;
  charitableOrganizationSourceCommercialName?: string;
  charitableOrganizationName?: string;
  charitableOrganizationNameAr?: string;
  charitableOrganizationStartLicanceDate?: Date;
  charitableOrganizationAnnualConfirmationDate?: Date;
  charitableOrganizationPhoneNumber?: string;
  charitableOrganizationType?: string;
  charitableOrganizationTypeAr?: string;
  charitableOrganizationOwnerName?: string;
  charitableOrganizationSSN?: string;
  charitableOrganizationPublicName?: string;
  charitableOrganizationLicanceCountryNumber?: string;
  charitableOrganizationWebsiteUrl?: string;
  charitableOrganizationEmail?: string;
  charitableOrganizationIsEmailVerified: boolean = false;
  charitableOrganizationRulesAcceptance: boolean = false;

  /**
   * رقم الترخيص الجمعية.
   */
  licenseNumber!: string;

  /**
   * ترخيص الجمعية او قرار انشاء الجمعية.
   */
  licenseAttachmentDocId!: string;
}