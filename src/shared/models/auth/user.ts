import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { AuthService } from '@core/services/auth/auth.service';

export class User extends BaseCrudModel<User, AuthService, string> {
  override $$__service_name__$$: string = 'AuthService';
  declare email?: string;
  declare identificationNumber?: number;
  declare version?: string;
  declare isActive?: string;
  declare fullName?: string;
  declare fullNameAr?: string;
  declare roleName?: string;
  declare roleNameAr?: string;
  declare profilePhoto?: string;
  declare profileId?: number;
}
