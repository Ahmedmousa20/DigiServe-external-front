import { Validators } from '@angular/forms';

export class SummitExternalSpeakerModel {
  declare parentRequestNumber: string;

  declare fullName: string;

  declare firstName: string;
  declare secondName: string;
  declare thirdName: string;
  declare lastName: string;

  /** نوع البطاقة */
  declare documentType: string;

  /** رقم الاقامة | الهوية */
  declare documentNumber: string;

  declare nationality: string;

  declare countryOfResidence: string;

  declare countryCode: string;

  /** الجنس */
  declare gender: string;

  declare dateOfBirthHijri: string;
  declare academicQualifications: string;
  declare workplace: string;
  declare jobTitle: string;
  declare phoneNumber: string;
  declare mobileNumber: string;
  declare region: string;
  declare city: string;
  declare district: string;
  declare street: string;
  declare buildingNumber: string;
  declare postalCode: string;
  declare additionalNumber: string;
  declare notes: string;
  declare email: string;
  declare twitter: string;
  declare facebook: string;
  declare otherSocialMedia: string;
  buildForm() {
    const {
      parentRequestNumber,
      fullName,
      firstName,
      secondName,
      thirdName,
      lastName,
      documentType,
      documentNumber,
      nationality,
      countryOfResidence,
      countryCode,
      gender,
    } = this;

    return {
      parentRequestNumber: [parentRequestNumber, Validators.required],
      fullName: [fullName, Validators.required],
      firstName: [firstName, Validators.required],
      secondName: [secondName, Validators.required],
      thirdName: [thirdName, Validators.required],
      lastName: [lastName, Validators.required],
      documentType: [documentType, Validators.required],
      documentNumber: [documentNumber, Validators.required],
      nationality: [nationality, Validators.required],
      countryOfResidence: [countryOfResidence, Validators.required],
      countryCode: [countryCode, Validators.required],
      gender: [gender, Validators.required],
      dateOfBirthHijri: [this.dateOfBirthHijri],
      academicQualifications: [this.academicQualifications],
      workplace: [this.workplace],
      jobTitle: [this.jobTitle],
      phoneNumber: [this.phoneNumber],
      mobileNumber: [this.mobileNumber],
      region: [this.region],
      city: [this.city],
      district: [this.district],
      street: [this.street],
      buildingNumber: [this.buildingNumber],
      postalCode: [this.postalCode],
      additionalNumber: [this.additionalNumber],
      notes: [this.notes],
      email: [this.email],
      twitter: [this.twitter],
      facebook: [this.facebook],
      otherSocialMedia: [this.otherSocialMedia],
    };
  }
}
