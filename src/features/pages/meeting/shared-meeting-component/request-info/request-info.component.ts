import { Component, Input, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UserDeatilsModalComponent } from '../user-deatils-modal/user-deatils-modal.component';

import { TranslateModule } from '@ngx-translate/core';
import { DatePipe, NgIf } from '@angular/common';
import { GatheringReadModel } from '@shared/models/features/gathering/gathering/gathering-readmodel';
import { WorkshopReadModel } from '@shared/models/features/workshop/workhop/workshop-readmodel';
import { LanguageService } from '@core/services/shared/language.service';
import { FileUploadService } from '@shared/file-upload';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { ReturnedForModificationNotesComponent } from '@shared/returned-for-modification-notes/returned-for-modification-notes.component';

@Component({
  selector: 'app-request-info',
  standalone: true,
  imports: [TranslateModule, DatePipe, NgIf, ReturnedForModificationNotesComponent],
  templateUrl: './request-info.component.html',
  styleUrl: './request-info.component.scss',
})
export class RequestInfoComponent {
  @Input() meeetingRequestModel?: WorkshopReadModel | GatheringReadModel | any;
  @Input() attachmentUrl?: string;
  @Input({ required: true })
  serviceId!: number;
  licenseDocId?: string;
  serviceFees?: number;

  private fileUploadService = inject(FileUploadService);
  langService = inject(LanguageService);
  private dialog = inject(MatDialog);
  paymentService = inject(SystemSettingsService);

  ngOnInit(): void {
    this.setLicenseDocLanguage(this.langService.getCurrentLanguage());
    this.langService.languageChanged$.subscribe((lang) => {
      this.setLicenseDocLanguage(lang);
    });
    this.getPaymentFeesOfService();
  }
  setLicenseDocLanguage(lang: string) {
    const isArabic = lang === LANGUAGE_ENUM.ARABIC;
    this.licenseDocId = isArabic
      ? this.meeetingRequestModel?.applicationInboxRequest?.licenseDocId
      : this.meeetingRequestModel?.applicationInboxRequest?.licenseDocIdEn;
  }
  openUserDetailsModal(): void {
    this.dialog.open(UserDeatilsModalComponent, {
      width: '100%',
      maxWidth: '1024px',
      data: this.meeetingRequestModel?.creationUser,
    });
  }

  getArAndEnProprety(item: any, baseProperty: string) {
    return this.langService.getPropretyArAndEnDynamic(item, baseProperty);
  }

  previewLicense() {
    const attachmentId = this.licenseDocId;
    if (attachmentId) this.fileUploadService.PreviewFileInPopup(attachmentId);
  }

  getPaymentFeesOfService(): void {
    if (!this.serviceId) return;
    this.paymentService.getServicePriceByServiceId(this.serviceId).subscribe({
      next: (servicePrice) => {
        const isCreatorGovernmental =
          this.meeetingRequestModel?.applicationInboxRequest?.entityTypeId ===
          ENTITIES_ENUM.GOVERNMENTAL_ACCOUNT;
        this.serviceFees = isCreatorGovernmental ? 0 : servicePrice.new;
      },
      error: (error) => {
        console.error('Error loading service price', error);
      },
    });
  }
}
