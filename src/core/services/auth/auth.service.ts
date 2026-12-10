import { startsWithTenValidator } from '@shared/validators/custom-validators';
import { inject, Injectable } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import {
  BehaviorSubject,
  catchError,
  finalize,
  map,
  Observable,
  of,
  shareReplay,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { Router } from '@angular/router';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';
import { User } from '@shared/models/auth/user';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LoggedInUser } from '@shared/models/auth/logged-in-user';
import { OtpSendRequest } from '@shared/models/auth/otpSendRequest';
import { confirmOtp } from '@shared/models/auth/confirmOtp';
import { userProfile } from '@shared/models/features/Login/Profile';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { BaseLookupModel } from '@features/lookups/base-lookup-model';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { LookupModel } from '@shared/models/features/lookups/lookup';
import { LoginModel } from '@shared/models/auth/login-user';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LocalStorageService } from '../shared/local-storage.service';
import { LoginViaNafathModel } from '@shared/models/features/Login/login-via-nafath-model';
import { LoginViaNafathRequest } from '../Login/nafath-login-service';
import { SKIP_LOADING } from '@core/interceptors/http-interceptors/loading.interceptor';
import {
  RegisterAvailabilityRequest,
  RegisterAvailabilityResult,
} from '@shared/models/auth/register-availability';

@Injectable({
  providedIn: 'root',
})
export class AuthService extends BaseCrudService<User, string> {
  serviceName: string = 'AuthService';
  router = inject(Router);
  private localStorageService = inject(LocalStorageService);
  private userPrivileges: number[] = [];
  private error$ = new Subject<string>();

  private loggedInUser: BehaviorSubject<LoggedInUser | undefined> = new BehaviorSubject<
    LoggedInUser | undefined
  >(undefined);
  private userRequest$?: Observable<LoggedInUser | undefined>;

  getUrlSegment(): string {
    return this.urlService.URLS.AUTH;
  }

  login(loginModel: LoginModel) {
    return this.http.post<SingleResponseData<AuthModel>>(
      this.getUrlSegment() + '/login',
      loginModel,
      { withCredentials: true }
    );
  }
  sendCodeViaNafath(nationalId: string) {
    return this.http.post<SingleResponseData<LoginViaNafathModel>>(
      `${this.getUrlSegment()}/nafath/code/${nationalId}`,
      {
        withCredentials: true,
      }
    );
  }

  loginViaNafathSelection(payload: LoginViaNafathRequest) {
    return this.http.post<SingleResponseData<AuthModel>>(
      `${this.getUrlSegment()}/nafath/auth`,
      payload
    );
  }

  logout() {
    return this.http.get<SingleResponseData<User>>(this.getUrlSegment() + '/logout', {
      withCredentials: true,
    });
  }

  // Drops every trace of the session from the browser. The UI language is kept so the user
  // lands on the login page in the language they were using.
  clearSession() {
    this.localStorageService.clearExcept([LOCALSTORAGE_ENUM.LANGUAGE, LOCALSTORAGE_ENUM.LANG]);
    this.setUser(undefined);
  }

  setUser(loggedInUser: LoggedInUser | undefined) {
    const user = loggedInUser ? Object.assign(new LoggedInUser(), loggedInUser) : undefined;
    this.loggedInUser.next(user);
  }

  getUser(): BehaviorSubject<LoggedInUser | undefined> {
    return this.loggedInUser;
  }

  getUser$(): Observable<LoggedInUser | undefined> {
    return this.loggedInUser.asObservable();
  }

  generateOtpForChangePasswordAsync(model: OtpSendRequest) {
    return this.http.post(this.getUrlSegment() + '/GenerateOtpForChangePasswordAsync', model, {
      withCredentials: true,
    });
  }

  confirmChangePasswordOtpAsync(model: confirmOtp) {
    return this.http.post(this.getUrlSegment() + '/ConfirmChangePasswordOtpAsync', model, {
      withCredentials: true,
    });
  }

  refreshToken() {
    return this.http.get<SingleResponseData<LoggedInUser>>(this.getUrlSegment() + '/refresh', {
      withCredentials: true,
    });
  }

  sendEmailOrPhoneToGetOtp(data: {
    email: string | null;
    otpType: Number | null;
    phone: string | null;
  }) {
    return this.http.post(`${this.getUrlSegment()}${'/otp'}`, data, { withCredentials: true });
  }

  verifyOtp(data: any) {
    return this.http.put(`${this.getUrlSegment()}${'/otp'}`, data, { withCredentials: true });
  }

  resetPassword(data: any): Observable<any> {
    return this.http.post<any>(`${this.getUrlSegment()}/password/reset`, data, {
      withCredentials: true,
    });
  }
  sendEmailOrPhoneToGetOtpPublic(data: any) {
    //
    return this.http.post(`${this.getUrlSegment()}${'/public/otp'}`, data, {
      withCredentials: true,
    });
  }

  verifyOtpPublic(data: any) {
    return this.http.put(`${this.getUrlSegment()}${'/public/otp'}`, data, {
      withCredentials: true,
    });
  }

  getUserPrivileges(): number[] {
    const privileges = localStorage.getItem('userPrivileges');
    return privileges ? JSON.parse(privileges) : [];
  }

  hasPrivilege(privilegeId: number): boolean {
    const privileges = this.getUserPrivileges();
    return privileges.includes(privilegeId);
  }
  getCurrentRole(): string | undefined {
    return this.loggedInUser.value?.roleName;
  }

  isRole(roleName: string): boolean {
    return this.loggedInUser.value?.roleName === roleName;
  }
  register(model: userProfile | null) {
    return this.http.post<SingleResponseData<LoggedInUser>>(
      this.getUrlSegment() + '/register',
      model,
      { withCredentials: true }
    );
  }

  // Tells which of the given registration identifiers already belong to an account.
  // Runs while the user types, so it must not raise the global spinner.
  checkRegisterAvailability(
    payload: RegisterAvailabilityRequest
  ): Observable<RegisterAvailabilityResult> {
    return this.http
      .post<
        SingleResponseData<RegisterAvailabilityResult>
      >(this.getUrlSegment() + '/register/availability', payload, { withCredentials: true, context: new HttpContext().set(SKIP_LOADING, true) })
      .pipe(map((response) => response.data));
  }

  getActiveRegisterLookup(): Observable<LookupModel[]> {
    return this.http
      .get<ListResponseData<LookupModel>>(this.urlService.URLS.LOOKUP + '/' + 'Active', {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<LookupModel>) => {
          return of(response.data);
        })
      );
  }

  // The signed-in user, loaded from the API the first time it is needed.
  ensureUser$(): Observable<LoggedInUser | undefined> {
    const user = this.loggedInUser.value;
    return user ? of(user) : this.loadUser();
  }

  // (Re)loads the signed-in user from the API; resolves to undefined when nobody is signed in.
  // The auth cookies are HttpOnly, so the server is the only source of truth. Concurrent callers
  // share one request.
  loadUser(): Observable<LoggedInUser | undefined> {
    this.userRequest$ ??= this.http
      .get<SingleResponseData<LoggedInUser | null>>(this.getUrlSegment() + '/me', {
        withCredentials: true,
      })
      .pipe(
        map((response) => response.data ?? undefined),
        catchError(() => of(undefined)),
        tap((user) => this.setUser(user)),
        finalize(() => (this.userRequest$ = undefined)),
        shareReplay(1)
      );
    return this.userRequest$;
  }

  hasRoleId(roleId: string): boolean {
    return this.loggedInUser.value?.roleIds?.includes(roleId) ?? false;
  }
  handleUnauthorized() {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  notifyError(messageKey: string) {
    this.error$.next(messageKey);
  }

  getErrorStream() {
    return this.error$.asObservable();
  }

  private hasTriedRefresh = false;

  tryRefreshOnStartup(): Observable<any> {
    if (this.hasTriedRefresh) return of(null);

    this.hasTriedRefresh = true;

    return this.refreshToken();
  }
}
