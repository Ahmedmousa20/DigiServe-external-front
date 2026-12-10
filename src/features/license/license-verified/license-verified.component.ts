import { DatePipe } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { FileUploadService } from '@shared/file-upload';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';

@Component({
  selector: 'app-license-verified',
  imports: [DatePipe,TranslateModule],
  templateUrl: './license-verified.component.html',
  styleUrl: './license-verified.component.scss'
})
export class LicenseVerifiedComponent {
@Input() request?:ApplicantInboxRequest;
@Input() amount?:number;
languageService = inject(LanguageService);
fileUploadService = inject(FileUploadService);
getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
previewLicense() {
    const attachmentId = this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ARABIC ? this.request?.licenseDocId : this.request?.licenseDocIdEn;
    if (attachmentId) this.fileUploadService.PreviewFileInPopup(attachmentId);
  }
}
