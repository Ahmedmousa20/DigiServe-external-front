import { Component, inject, Input, OnInit } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { CommonModule, DatePipe } from '@angular/common';
import { userProfile } from '@shared/models/features/Login/Profile';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { TranslateModule } from '@ngx-translate/core';
import { UserDetailsModalComponent } from '../../../exhibition/awareness/modals/user-details-modal/user-details-modal.component';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { STATUS_ENUM } from '@core/enums/status-enum';
import { FileDownloadResponse, FileUploadService } from '@shared/file-upload';
import { CheckIsAccountGovernmental } from '@shared/services/check-is-account-governmental.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { REQUEST_PROCESS_TYPE_ENUM } from '@core/enums/request-process-type-enum';
import { map, Observable, switchMap } from 'rxjs';
import { Config } from '@core/constants/config';
import { UrlService } from '@core/services/url.service';
import { HttpClient } from '@angular/common/http';
import { ReturnedForModificationNotesComponent } from '@shared/returned-for-modification-notes/returned-for-modification-notes.component';
export interface requestInfo {
  applicationNumber: string;
  requestNumber?: string | null;
  applicationInbox?: any;
  serviceNameAr: string;
  serviceNameEn: string;
  userFullNameEn: string;
  userFullNameAr: string;
  statusNameEn: string;
  statusNameAr: string;
  employeeNameEn: string;
  employeeNameAr: string;
  inboxCreationDate: string;
  fkStatusId: number | null | undefined;
  serviceFees: number;
  licenseDocId: string | null | undefined;
  licenseDocIdEn: string | null | undefined;
  entityAr: string | null | undefined;
  entityEn: string | null | undefined;
  serviceId: number;
  islocal?: boolean;
  isChangeModifcationDate?: boolean;
  isChangeModifcationPlace?: boolean;
  processId: number;
  customFees?: number | null | undefined;
}

@Component({
  selector: 'app-request-info',
  imports: [CommonModule, TranslateModule, ReturnedForModificationNotesComponent],
  templateUrl: './request-info.component.html',
  styleUrl: './request-info.component.scss',
})
export class RequestInfoComponent implements OnInit {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  // @Input() requestInfo!: Informative;
  dialog = inject(MatDialog);
  @Input() requestInfo!: requestInfo;
  @Input() userProfile!: userProfile;
  langServic = inject(LanguageService);
  fileUploadService = inject(FileUploadService);
  statusEnum = STATUS_ENUM;
  licenseDocId?: string | null | undefined;
  serviceFees: number = 0;
  checkIsAccountGovernmental = inject(CheckIsAccountGovernmental);
  SERVICE_FEES_ENUM = SERVICE_FEES_ENUM;
  paymentService = inject(SystemSettingsService);
  openUserDetailsModal(): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      userProfile: this.userProfile,
    };
    dialogConfig.width = this.dialogSize.width;
    dialogConfig.maxWidth = this.dialogSize.maxWidth;
    const dialogRef = this.dialog.open(UserDetailsModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe();
  }

  getCurrentLanguage() {
    return this.langServic.getCurrentLanguage();
  }

  getStatusName(): string {
    if (!this.requestInfo) return '';
    return this.isEnglish()
      ? this.requestInfo.statusNameEn || ''
      : this.requestInfo.statusNameAr || '';
  }

  getFullName(): string {
    if (!this.requestInfo) return '';
    return this.isEnglish()
      ? this.requestInfo.userFullNameEn || ''
      : this.requestInfo.userFullNameAr || '';
  }

  getEmployeeName(): string {
    if (!this.requestInfo) return '';
    return this.isEnglish()
      ? this.requestInfo.employeeNameEn || ''
      : this.requestInfo.employeeNameAr || '';
  }

  getEntityName(): string {
    if (!this.requestInfo) return '—';
    return this.isEnglish() ? this.requestInfo.entityEn || '—' : this.requestInfo.entityAr || '—';
  }

  isEnglish(): boolean {
    return this.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }

  ngOnInit() {
    console.log(this.requestInfo);
    this.setLicenseDocLanguage(this.langServic.getCurrentLanguage());
    this.langServic.languageChanged$.subscribe((lang) => {
      this.setLicenseDocLanguage(lang);
    });
    this.checkIsAccountGovernmental.checkIsAccountGovernmental();
    this.getPaymentFeesOfService();
  }
  setLicenseDocLanguage(lang: string) {
    const isArabic = lang === LANGUAGE_ENUM.ARABIC;
    this.licenseDocId = isArabic
      ? this.requestInfo?.licenseDocId
      : this.requestInfo?.licenseDocIdEn;
  }
  previewLicense() {
    const attachmentId = this.licenseDocId;
    if (attachmentId) {
      this.downloadSingle(attachmentId).subscribe((response: any) => {
        if (response && response.fileBytes) {
          const blob = this.base64ToBlob(response.fileBytes, response.contentType);
          const url = URL.createObjectURL(blob);
          window.open(url, '_blank');
        }
      });
    }
  }
  PreviewFileInPopup(DocId: string) {
    let imageMimeTypes = Config.FILE_TYPES.DEFAULT_FILE_TYPES_IMAGE_ONLY;
    let iFrameMimeTypes = ['application/pdf', 'text/plain'];
    const dialogConfig = new MatDialogConfig();
    return this.downloadSingle(DocId)
      .pipe(
        map((response: any) => {
          if (response) {
            // var contentType = response.filemime;
            const blob = this.base64ToBlob(response.fileBytes, response.contentType);

            return URL.createObjectURL(blob);
          }
          return null;
        })
      );
  }

  base64ToBlob(base64: string, mimeType: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  }
  private http = inject(HttpClient);
  private urlService = inject(UrlService);
  downloadMultiple(attachmentIds: string[]): Observable<FileDownloadResponse[]> {
    return this.http.post<FileDownloadResponse[]>(
      this.urlService.URLS.FILE_DOWNLOAD,
      attachmentIds,
      {
        withCredentials: true,
      }
    );
  }
  downloadSingle(attachmentId: string): Observable<FileDownloadResponse> {
    return this.downloadMultiple([attachmentId]).pipe(map((files) => files[0]));
  }
  getPaymentFeesOfService(): void {
    if (!this.requestInfo?.serviceId) return;
    this.paymentService
      .getServicePriceByServiceId(this.requestInfo?.serviceId, this.requestInfo?.islocal)
      .subscribe({
        next: (servicePrice) => {
          this.setServicePrice(servicePrice);
        },
        error: (error) => {
          console.error('Error loading service price', error);
        },
      });
  }

  setServicePrice(servicePrice: any) {
    if (this.requestInfo.customFees) {
      this.serviceFees = this.requestInfo.customFees;
      return;
    }
    if (this.requestInfo?.processId == REQUEST_PROCESS_TYPE_ENUM.NEW) {
      this.serviceFees = servicePrice.new;
    }
    if (this.requestInfo?.processId == REQUEST_PROCESS_TYPE_ENUM.MODIFICATION) {
      if (this.requestInfo?.isChangeModifcationDate) {
        this.serviceFees = this.serviceFees + servicePrice.modificatonDate;
      }
      if (this.requestInfo?.isChangeModifcationPlace) {
        this.serviceFees = this.serviceFees + servicePrice.modificatonLocation;
      }
    }
    if (this.requestInfo?.processId == REQUEST_PROCESS_TYPE_ENUM.CANCELLATION) {
      this.serviceFees = servicePrice.cancellation;
    }
  }
}
