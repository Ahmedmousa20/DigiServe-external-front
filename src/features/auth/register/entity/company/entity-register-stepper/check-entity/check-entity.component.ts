import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { LanguageService } from '@core/services/shared/language.service';
import { ButtonModule } from 'primeng/button';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { CancelModalComponent } from '../cancel-modal/cancel-modal.component';
@Component({
  selector: 'app-check-entity',
  imports: [InputTextModule, ButtonModule, TranslateModule],
  templateUrl: './check-entity.component.html',
  styleUrl: './check-entity.component.scss',
})
export class CheckEntityComponent {
  form!: FormGroup;

  linkedAccountList: any;
  companyData: any;
  verifiedPhoneForEntityRegisteriation: any;
  companyRegisteredList: any;
  dialog = inject(MatDialog);
    dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };
  private fb = inject(FormBuilder);
  inquiryStore = inject(InquiryStore);
  languageService = inject(LanguageService);
  getArAndEnProprety = this.languageService.getArAndEnProprety;
  loadingCompanyData() {
    this.companyData = this.inquiryStore.data().linkedAccount?.company;
  }
  ngOnInit() {
    this.loadingCompanyData();
    // this.buildForm();
  }
  nextStep() {
    this.inquiryStore.nextStep();
  }
  prevStep() {
    this.inquiryStore.prevStep();
  }
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
  }
    openDialogOnCancel(): void {
    const dialogRef = this.dialog.open(CancelModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
