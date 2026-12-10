// The signed-in user as returned by GET api/externalAuth/me. The user-data cookie is HttpOnly,
// so this in-memory copy (AuthService) is the only way the SPA knows who is signed in.
export class LoggedInUser {
  version?: string;
  isActive?: boolean;
  fullName?: string;
  fullNameAr?: string;
  fullNameEn?: string;
  roleId?: string;
  roleName?: string;
  roleNameAr?: string;
  profilePhoto?: string;
  profileId?: number;
  phoneNumber?: string;
  email?: string;
  linkedAccountId?: number;
  companyId?: number | null;
  pid?: number;
  userId?: string;
  roleIds: string[] = [];
  roles: string[] = [];
}
