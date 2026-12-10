import { Component, Inject, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-user-deatils-modal',
  standalone: true,
  imports: [TranslateModule,DatePipe],
  templateUrl: './user-deatils-modal.component.html',
  styleUrl: './user-deatils-modal.component.scss',
})
export class UserDeatilsModalComponent {
  langService = inject(LanguageService);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<UserDeatilsModalComponent>
  ) {}

  close() {
    this.dialogRef.close();
  }

  /** Bind bilingual props from objects (name/nameAr etc.) */
  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getArAndEnProperty(item, baseProperty);
  }
}
