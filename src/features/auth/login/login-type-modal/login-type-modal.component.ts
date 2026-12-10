import { LinkedAccount } from './../../../../shared/models/Orders/linkedAccount';
import { AuthService } from '@core/services/auth/auth.service';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { LoginModel } from '@shared/models/auth/login-user';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { NgForOf } from '@angular/common';


@Component({
  selector: 'app-login-type-modal',
  imports: [NgForOf, TranslateModule],
  templateUrl: './login-type-modal.component.html',
  styleUrl: './login-type-modal.component.scss'
})
export class LoginTypeModalComponent {

  // injection
  authService = inject(AuthService);
  localizationService = inject(LanguageService)

  // params
  @Input() linkedAccounts!: LinkedAccount[];
  @Output() accountSelected = new EventEmitter<number>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { linkedAccounts: LinkedAccount[] },
    private dialogRef: MatDialogRef<LoginTypeModalComponent>
  ) {
    this.linkedAccounts = data.linkedAccounts;
  }

  // fields
  selectedAccountId: number | null = null;

  // functions

  onSelectAccount(id: number) {
    this.selectedAccountId = id;
  }

  onConfirm() {
    if (this.selectedAccountId) {
      this.accountSelected.emit(this.selectedAccountId);
    }
  }

  onCancel() {
    this.accountSelected.emit(0);
  }
}
