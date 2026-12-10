import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { ProfileService } from '@core/services/Login/Profile.service';
import { ProfileInterceptor } from '@core/interceptors/model-interceptors/lookups/Login/Profile.interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Lookup } from '../workshop/workshop-details';
import { LookupModel } from '../lookups/lookup';

const { send, receive } = new ProfileInterceptor();

@InterceptModel({ send, receive })
export class userProfile extends BaseCrudModel<userProfile, ProfileService> {
  override $$__service_name__$$: string = 'ProfileService';
  declare departmentId?: number;
  declare regionId?: number;
  declare cityId?: number;

  // Core personal info
  declare nationalId?: string;
  declare userName?: string;
  declare fullNameAr?: string;
  declare fullNameEn?: string;
  declare birthDate?: Date | string;
  declare nationalityId?: number;
  declare genderId?: number;

  declare educationLevelId?: number;

  //////////////////ahmed
  declare nationality?: Lookup;
  declare educationLevel?: Lookup;
  declare region?: Lookup;
  declare city?: Lookup;
  declare gender?: Lookup;
  declare gander?: Lookup;
  ///////////////////

  // Contact info
  declare email?: string;
  declare phoneNumber?: string;
  declare isActive?: boolean;
  declare linkedAccounts: LinkedAccountModel[];
  declare roles: RoleProfile[];

  // Credentials
  declare password?: string;
  declare confirmPassword?: string;

  declare joinDate?: Date | string;
  declare roleKeys?: string[];
  buildForm() {
    const {
      nationalId,
      fullNameAr,
      fullNameEn,
      birthDate,
      nationalityId,
      genderId,
      educationLevelId,
      regionId,
      cityId,
      email,
      phoneNumber,
      password,
      confirmPassword,
    } = this;

    return {
      nationalId: [
        nationalId,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.PHONE_NUMBER_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          CustomValidators.pattern('ENG_NUMMBER_ONLY'),
        ],
      ],
      fullNameAr: [
        fullNameAr,
        [
          Validators.required,
          CustomValidators.pattern('AR_NUM'),
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
        ],
      ],
      fullNameEn: [
        fullNameEn,
        [
          Validators.required,
          CustomValidators.pattern('ENG_NUM'),
          Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
        ],
      ],
      birthDate: [birthDate, [Validators.required]],

      nationalityId: [nationalityId, [Validators.required]],
      genderId: [genderId, [Validators.required]],
      educationLevelId: [educationLevelId, [Validators.required]],

      regionId: [regionId, [Validators.required]],
      cityId: [cityId, [Validators.required]],

      email: [
        email,
        [
          Validators.required,
          CustomValidators.pattern('EMAIL'),
          Validators.maxLength(CustomValidators.defaultLengths.EMAIL_MAX),
        ],
      ],
      phoneNumber: [
        phoneNumber,
        [
          Validators.required,
          CustomValidators.pattern('PHONE_NUMBER'),
          Validators.maxLength(CustomValidators.defaultLengths.PHONE_NUMBER_MAX),
        ],
      ],

      password: [
        password,
        [
          Validators.required,
          Validators.minLength(CustomValidators.defaultLengths.PASSWORD_MIN),
          Validators.maxLength(CustomValidators.defaultLengths.PASSWORD_MAX),
          CustomValidators.strongPassword(), // ✅ keep this last
        ],
      ],
      confirmPassword: [confirmPassword, [Validators.required, CustomValidators.match('password')]],
    };
  }
}

export class RoleProfile {
  declare id: string;
  declare roleName: string;
  declare roleNameAr: string;
  declare name: string;
}

export class LinkedAccountModel {
  declare entityTypeId: number;
  declare companyId: number;
  declare userProfileId: number;
  declare statusId: number;
  declare number: string;
  declare managerPhoneNumber: string;
  declare name: string;
  declare email: string;
  declare company: CompanyModel;
}

export class CompanyModel {
  declare annualConfirmationDate: string;
  declare unionNumber: string;
  declare expirationDate: string;
  declare activityCommercialType: string;
  declare sourceCommercialName: string;
  declare name: string;
  declare nameAr: string;
  declare licanceStatus: string;
  declare startLicanceDate: string;
  declare expirationLicanceDate: string;
  declare companyType: string;
  declare ownerName: string;
  declare sSN: string;
  declare publicName: string;
  declare licanceCountryNumber: string;
  declare buildingNumber: string;
  declare regionName: string;
  declare postNumber: string;
  declare street: string;
  declare city: string;
  declare additionalNumber: string;
  declare websiteUrl: string | null;
  declare email: string;
  declare isEmailVerified: boolean;
  declare rulesAcceptance: boolean;
  declare linkedAccountId: number;
}
