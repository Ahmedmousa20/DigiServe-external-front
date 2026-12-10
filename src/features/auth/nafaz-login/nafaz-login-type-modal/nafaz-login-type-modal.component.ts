import { Component, Inject, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { NgForOf } from '@angular/common';

import { LinkedAccount } from './../../../../shared/models/Orders/linkedAccount';
import { LanguageService } from '@core/services/shared/language.service';

@Component({
  selector: 'app-nafaz-login-type-modal',
  standalone: true,
  imports: [NgForOf, TranslateModule],
  templateUrl: './nafaz-login-type-modal.component.html',
  styleUrl: './nafaz-login-type-modal.component.scss',
})
export class NafazLoginTypeModalComponent {
  localizationService = inject(LanguageService);

  linkedAccounts: LinkedAccount[] = [];
  selectedAccountId: number | null = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { linkedAccounts: LinkedAccount[] },
    private dialogRef: MatDialogRef<NafazLoginTypeModalComponent>
  ) {
    this.linkedAccounts = data?.linkedAccounts ?? [];
  }

  onSelectAccount(id: number): void {
    this.selectedAccountId = id;
  }

  onConfirm(): void {
    if (!this.selectedAccountId) return;
    this.dialogRef.close(this.selectedAccountId);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
