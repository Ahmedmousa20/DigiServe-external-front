import { DatePipe } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { FileUploadService } from '@shared/file-upload';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-license-verified-with-date',
  imports: [TranslateModule, TableModule],
  templateUrl: './license-verified-with-date.component.html',
  styleUrl: './license-verified-with-date.component.scss',
})
export class LicenseVerifiedWithDateComponent {
  attendance!: any[];
  first: number = 0;
  rows: number = 10;

  @Input() request?: ApplicantInboxRequest;
  @Input() amount?: number;
  languageService = inject(LanguageService);
  fileUploadService = inject(FileUploadService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  ngOnInit() {
    this.attendance = [{}];
  }

  previewLicense() {
    const attachmentId =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ARABIC
        ? this.request?.licenseDocId
        : this.request?.licenseDocIdEn;
    if (attachmentId) this.fileUploadService.PreviewFileInPopup(attachmentId);
  }
}
