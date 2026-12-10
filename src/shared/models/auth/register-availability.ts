// Only the supplied fields are checked. The national id also tells the email/phone checks
// which account's own contact info to ignore. The backend rejects unknown properties.
export interface RegisterAvailabilityRequest {
  nationalId?: string;
  email?: string;
  phoneNumber?: string;
}

export interface RegisterAvailabilityResult {
  nationalIdExists: boolean;
  emailExists: boolean;
  phoneNumberExists: boolean;
}
