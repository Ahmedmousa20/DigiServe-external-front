import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { LanguageService } from '@core/services/shared/language.service';
import { userProfile } from '@shared/models/features/Login/Profile';

@Component({
  selector: 'app-user-details-modal',
  standalone: true,
  imports: [TranslateModule, CommonModule],
  templateUrl: './user-details-modal.component.html',
  styleUrl: './user-details-modal.component.scss',
})
export class UserDetailsModalComponent implements OnInit {
  private readonly data = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<UserDetailsModalComponent>);
  private readonly langService = inject(LanguageService);

  userProfile!: userProfile;

  ngOnInit(): void {
    this.userProfile = this.data?.userProfile || this.data || new userProfile();
  }

  close(): void {
    this.dialogRef.close();
  }

  /** Bind bilingual props from objects (name/nameAr etc.) */
  getArAndEnProperty(item: any, baseProperty: string): string {
    return this.langService.getArAndEnProperty(item, baseProperty);
  }

  /** Safe getter for nested properties */
  getProperty(obj: any, prop: string): any {
    return obj?.[prop] ?? '-';
  }
}
