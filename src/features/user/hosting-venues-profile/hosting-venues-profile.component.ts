import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MenuItem, SharedModule } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProfileData } from '@shared/models/Orders/profile-data';
import { VenueImagesModalComponent } from './venue-images-modal/venue-images-modal.component';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { TranslateModule } from '@ngx-translate/core';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { FileUploadService } from '@shared/file-upload';
@Component({
  selector: 'app-hosting-venues-profile',
  imports: [
    CommonModule,
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    AttachmentOneFilePreviewComponent,
    PillPaymentTabComponent,
    TranslateModule,
    DatePipe,
    RouterLink,
    SharedModule
  ],
  templateUrl: './hosting-venues-profile.component.html',
  styleUrl: './hosting-venues-profile.component.scss',
})
export class HostingVenuesProfileComponent implements OnInit {
  breadcrumbs: MenuItem[] | undefined;
  dialog = inject(MatDialog);
  profileData!: ProfileData;
  private route = inject(ActivatedRoute);
  home: MenuItem | undefined;
  langService = inject(LanguageService);
  private fileUploadService = inject(FileUploadService);

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  ngOnInit() {
    this.breadcrumbs = [
      { label: 'breadcrumbs.home', routerLink: '/entity-home' },
      { label: 'USER_MENU.CHANGE_PASSWORD' },
    ];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.profileData = this.route.snapshot.data['profileData'];
  }
  openDialog(hallGalleries: any): void {
    const dialogRef = this.dialog.open(VenueImagesModalComponent as any, {
      ...this.dialogSize,
      data: { images: hallGalleries },
    });
    dialogRef.afterClosed().subscribe();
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
