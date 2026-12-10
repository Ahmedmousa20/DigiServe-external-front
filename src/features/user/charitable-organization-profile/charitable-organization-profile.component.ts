import { Component, inject, OnInit } from '@angular/core';
import { MenuItem, SharedModule } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { CommonModule } from '@angular/common';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { TranslateModule } from '@ngx-translate/core';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { FileUploadService } from '@shared/file-upload';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
@Component({
  selector: 'app-charitable-organization-profile',
  imports: [
    CommonModule,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    PillPaymentTabComponent,
    TranslateModule,
    RouterLink,
    SharedModule,
    AttachmentOneFilePreviewComponent,
  ],
  templateUrl: './charitable-organization-profile.component.html',
  styleUrl: './charitable-organization-profile.component.scss',
})
export class CharitableOrganizationProfileComponent {
  breadcrumbs: MenuItem[] | undefined;
  profileData!: ProfileData;
  private route = inject(ActivatedRoute);
  private fileUploadService = inject(FileUploadService);
  private linkedAccountService = inject(LinkedAccountService);
  localStorageService = inject(LocalStorageService);

  currentLinkedAccount: LinkedAccount | null = null;

  home: MenuItem | undefined;

  langService = inject(LanguageService);
  attendance: any[] = [];

  ngOnInit() {
    this.breadcrumbs = [
      { label: 'breadcrumbs.home', routerLink: '/entity-home' },
      { label: 'USER_PROFILE.SECOND_BREADCRUMB' },
    ];
    this.attendance = [{}];
    this.profileData = this.route.snapshot.data['profileData'];

    this.currentLinkedAccount = this.localStorageService.get(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT
    ) as LinkedAccount;
  }

  IsCurrentLangEnglish(): any {
    const isEnglish = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish;
  }

  generateLinkedAccountTemplate(linkedAccountId: number) {
    if (this.profileData?.enDocId || this.profileData?.arDocId) {
      this.downloadFile();
    } else {
      this.linkedAccountService.generateLinkedAccountTemplate(linkedAccountId).subscribe({
        next: (response) => {
          if (response.data) {
            this.profileData.arDocId = response.data.arDocId;
            this.profileData.enDocId = response.data.enDocId;
            this.downloadFile();
          }
        },
      });
    }
  }

  downloadFile() {
    var docid = this.IsCurrentLangEnglish() ? this.profileData?.enDocId : this.profileData?.arDocId;

    if (!docid) {
      return;
    }
    this.fileUploadService.PreviewFileInPopup(docid);
  }
}
