import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';

import { AuthService } from '@core/services/auth/auth.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';
import { SingleResponseData } from '@shared/models/shared/response/single-response-data';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { LoginModel } from '@shared/models/auth/login-user';
import { LoginTypeModalComponent } from './login-type-modal/login-type-modal.component';
import { DATEPICKER_VALUE_ACCESSOR } from 'primeng/datepicker';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { Accordion } from 'primeng/accordion';
import { AuthHelperService } from '@core/services/shared/auth-helper.service';
import { AlertService } from '@core/services/shared/alert.service';

@Component({
  selector: 'app-login',
  imports: [InputTextModule, ReactiveFormsModule, TranslateModule, RouterModule, PasswordModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  errorMessage: string | null = null;

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private localStorageService = inject(LocalStorageService);
  private authHelperService = inject(AuthHelperService);
  alertService = inject(AlertService);
  private dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  ngOnInit() {
    this.initLoginForm();
    if (this.authHelperService.isLoggedIn()) this.authService.logout().subscribe({});
  }

  private initLoginForm(): void {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(2)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
    });
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.errorMessage = null;
    this.loading = true;

    const { username, password } = this.loginForm.value;
    const loginModel: LoginModel = { userName: username, password, linkedAccountId: null };

    this.authService.login(loginModel).subscribe({
      next: (response: SingleResponseData<AuthModel>) => {
        this.loading = false;
        const data = response.data;

        this.handleSuccessfulLogin(data, loginModel);
      },
      error: (error) => {
        // this.loading = false;
        // console.error('Login error:', error);
        // this.errorMessage = error?.message || 'حدث خطأ أثناء تسجيل الدخول، حاول مرة أخرى.';
        const messageKey =
          error?.status === 0
            ? 'SERVER_INTERNAL_ERROR'
            : error?.error?.error?.messageKey ||
              error?.error?.message ||
              error?.messageKey ||
              'SERVER_INTERNAL_ERROR';

        this.alertService.showErrorMessage({
          messages: ['COMMON.' + messageKey],
        });
      },
    });
  }
  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
  }

  private handleSuccessfulLogin(data: AuthModel, loginModel: LoginModel): void {
    // Save user data locally
    this.localStorageService.set(LOCALSTORAGE_ENUM.FULLNAME, data.fullName);
    this.localStorageService.set(LOCALSTORAGE_ENUM.FULLNAME_AR, data.fullNameAr);
    this.localStorageService.set(LOCALSTORAGE_ENUM.PHONE_NUMBER, data.phoneNumber);
    this.localStorageService.set(LOCALSTORAGE_ENUM.EMAIL, data.email);
    this.localStorageService.set(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS, data.linkedAccounts ?? []);
    this.localStorageService.set(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT,
      data.currentLinkedAccount ?? null
    );
    this.localStorageService.set(LOCALSTORAGE_ENUM.STILL_LOGED_IN, true);

    //this.localStorageService.set(LOCALSTORAGE_ENUM.LOCKOUT_END, data.lockoutEnd);

    if (data.privileges && data.privileges.length !== 0)
      localStorage.setItem(
        'userPrivileges',
        JSON.stringify(data.privileges.map((p) => p.fkPrivilegeId))
      );

    if (!data.currentLinkedAccount && data.linkedAccounts.length === 0) {
      this.router.navigate(['home-individual']);
      return;
    }
    if (!data.currentLinkedAccount && data.linkedAccounts.length > 0) {
      this.openLinkedAccountsDialog(data.linkedAccounts, loginModel);
      return;
    }

    this.navigateBasedOnLinkedAccount(data.currentLinkedAccount);
  }

  private navigateBasedOnLinkedAccount(account: LinkedAccount) {
    switch (account.statusId) {
      case LinkedAccountStatus.WAITING_FOR_LINKED:
      case LinkedAccountStatus.WAITING_FOR_INVOICE_PAYMENT:
      case LinkedAccountStatus.PENDING_COMPLETION_OF_REQUIREMENTS:
      case LinkedAccountStatus.CANCELED_ACCOUNT:
        this.router.navigate([`home-account-pending/${account.id}`]);
        break;
      // case LinkedAccountStatus.CANCELED_ACCOUNT:
      //   this.router.navigate(['home-individual']);
      //   break;
      case LinkedAccountStatus.LINKED_ACCOUNT:
        this.router.navigate(['entity-home']);
        break;
      default:
        this.router.navigate(['home-individual']);
        break;
    }
  }

  navigateToForgotPassword(): void {
    this.router.navigate(['forget-password']);
  }

  private openLinkedAccountsDialog(linkedAccounts: any[], baseLogin: LoginModel): void {
    const dialogRef = this.dialog.open(LoginTypeModalComponent, {
      ...this.dialogSize,
      data: { linkedAccounts: linkedAccounts },
    });

    dialogRef.componentInstance.accountSelected.subscribe((selectedId: number) => {
      if (selectedId > 0) {
        baseLogin.linkedAccountId = selectedId;
        this.authService.login(baseLogin).subscribe({
          next: (res) => this.handleSuccessfulLogin(res.data, baseLogin),
          error: (err) => console.error('Error logging in with linked account:', err),
        });
      }
      dialogRef.close();
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  goToSignUp() {
    this.router.navigate(['register']);
  }

  loginViaNafath() {
    this.router.navigate(['nafaz']);
  }
}
