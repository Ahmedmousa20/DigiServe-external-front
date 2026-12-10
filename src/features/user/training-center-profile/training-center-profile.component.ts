import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { TranslateModule } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { FileUploadService } from '@shared/file-upload';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { AccordionModule } from 'primeng/accordion';
import { MenuItem, SharedModule } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-training-center-profile',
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
  templateUrl: './training-center-profile.component.html',
  styleUrl: './training-center-profile.component.scss'
})
export class TrainingCenterProfileComponent {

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
