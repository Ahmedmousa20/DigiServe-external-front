import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuItem, SharedModule } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { FileUploadService } from '@shared/file-upload';
import { AttachmentOneFilePreviewComponent } from "@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component";

@Component({
  selector: 'app-government-profile',
  imports: [CommonModule, BreadcrumbModule, AccordionModule, TableModule, TranslateModule, RouterLink, SharedModule, AttachmentOneFilePreviewComponent],
  templateUrl: './government-profile.component.html',
  styleUrl: './government-profile.component.scss',
})
export class GovernmentProfileComponent implements OnInit {
  breadcrumbs: MenuItem[] | undefined;
  profileData!: ProfileData;
  private route = inject(ActivatedRoute);
  langService = inject(LanguageService);
  private fileUploadService = inject(FileUploadService);

  home: MenuItem | undefined;

  attendance: any[] = [];

  ngOnInit() {
    this.breadcrumbs = [
      { label: 'breadcrumbs.home', routerLink: '/entity-home' },
      { label: 'USER_MENU.CHANGE_PASSWORD' },
    ];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.profileData = this.route.snapshot.data['profileData'];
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
     this.fileUploadService.PreviewFileInPopup(docid);

  }
}
