import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuItem, SharedModule } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { TranslateModule } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
@Component({
  selector: 'app-speaker-profile',
  imports: [
    CommonModule,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    PillPaymentTabComponent,
    AttachmentOneFilePreviewComponent,
    TranslateModule, 
    RouterLink, 
    SharedModule
  ],
  templateUrl: './speaker-profile.component.html',
  styleUrl: './speaker-profile.component.scss',
})
export class SpeakerProfileComponent implements OnInit {
  breadcrumbs: MenuItem[] | undefined;
  profileData!: ProfileData;
  private route = inject(ActivatedRoute);
  private fileUploadService = inject(GlobalFileUploadService);

  home: MenuItem | undefined;

  attendance: any[] = [];
  langService = inject(LanguageService);

  ngOnInit() {
    this.breadcrumbs = [
      { label: 'breadcrumbs.home', routerLink: '/entity-home' },
      { label: 'breadcrumbs.profile' }
    ];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.profileData = this.route.snapshot.data['profileData'];
  }

  IsCurrentLangEnglish(): any {
    const isEnglish = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish;
  }

  downloadFile() {
    var docid = this.IsCurrentLangEnglish() ? this.profileData?.enDocId : this.profileData?.arDocId;

    if (!docid) {
      return;
    }
    this.fileUploadService.downloadFile(docid).subscribe();
  }
}
