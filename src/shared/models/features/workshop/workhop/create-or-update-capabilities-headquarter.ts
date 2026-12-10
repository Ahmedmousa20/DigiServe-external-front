export class CreateOrUpdateCapabilitiesHeadquarter {
  declare id: number;

  declare unionNumber: string;
  declare nameAr: string;
  declare nameEn: string;

  declare sourceCommercialName: string | null;

  declare activityCommercialType: string;
  declare activityCommercialTypeAr: string;

  declare startLicanceDate: string;
  declare annualConfirmationDate: string;

  declare licanceCountryNumber: string | null;
  declare publicName: string | null;

  declare licanceCountryAttachment: string;

  declare safetyLicenseNumber: string;
  declare licanceSafetyAttachment: string;

  declare buildingNumber: string | null;

  declare regionName: string;
  declare regionNameAr: string;

  declare postNumber: string | null;
  declare street: string | null;
  declare additionalNumber: string | null;

  declare receptionArea: number;
  declare parkingNumber: number;
  declare totalArea: number;

  declare marketingBio: string;

  declare email: string;
  declare isEmailVerified: boolean;

  declare phoneNumber: string;
  declare rulesAcceptance: boolean;

  declare fkCityId: number;
}
