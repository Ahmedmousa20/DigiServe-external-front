import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { userProfile } from './Profile';

export interface AuthModel {
  id: number | null;
  message: string | null;
  messageCode: number | null;
  isAuthenticated: boolean;
  token: string | null;
  expireOn: string;
  roleId: string | null;
  roleName: string | null;
  roleNameAr: string | null;
  fullName: string | null;
  fullNameAr: string | null;
  profilePhoto: string | null;
  phoneNumber: string | null;
  lockoutEnd: string | null;
  privileges: PrivilegeModel[];
  roles: AuthRoleModel[];
  currentLinkedAccount: LinkedAccount;
  linkedAccounts: LinkedAccount[];
  email: string | null;
}

export interface AuthRoleModel {
  id: string;
  roleName: string;
  roleNameAr: string;
}

export interface PrivilegeModel {
  fkPrivilegeId: number | null;
  fkUserProfile: number | null;
  userProfile: userProfile;
}
