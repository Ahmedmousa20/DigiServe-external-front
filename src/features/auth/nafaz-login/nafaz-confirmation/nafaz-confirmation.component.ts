import { Component, inject } from '@angular/core';
import { LoginTypeModalComponent } from '../../login/login-type-modal/login-type-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { LanguageService } from '@core/services/shared/language.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-nafaz-confirmation',
  imports: [TranslateModule],
  templateUrl: './nafaz-confirmation.component.html',
  styleUrl: './nafaz-confirmation.component.scss',
})
export class NafazConfirmationComponent {
  dialog = inject(MatDialog);
  languageService = inject(LanguageService);

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  openDialog() {
    const dialogRef = this.dialog.open(LoginTypeModalComponent, this.dialogSize);
    dialogRef.afterClosed().subscribe(() => {});
  }

  // #region localization
  localize(item: any, field: string): string {
    return this.languageService.getLocalizedValueDynamic(item, field);
  }

  isArabic() {
    return this.languageService.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) === 'ar';
  }

  translate(ar: string, en: string): string {
    return this.isArabic() ? ar : en;
  }
}
