export interface RegisterModel {
  nationalId: string;
  firstNameAr: string;
  middleNameAr?: string;
  lastNameAr: string;
  fullNameAr: string;
  genderID: number;
  cityId: number;
  regionId: number;
  educationLevelId?: number;
  email: string;
  phone: string;
  password: string;
}
