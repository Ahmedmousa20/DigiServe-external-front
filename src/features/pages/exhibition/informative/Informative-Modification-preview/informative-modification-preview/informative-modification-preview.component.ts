import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MenuItem } from 'primeng/api';

import { AccordionModule } from 'primeng/accordion';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { Textarea } from 'primeng/textarea';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ActivatedRoute, Router } from '@angular/router';

import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { convertDate } from '@core/utils/general-helper';
import { ReasonModificationModel } from '@shared/models/features/exhibition/informative-modification/reason-modification-model';
import { userProfile } from '@shared/models/features/Login/Profile';
import { InformativeDateModel } from '@shared/models/features/exhibition/informative-modification/informative-date-model';
import { InformativePlaceModel } from '@shared/models/features/exhibition/informative-modification/informative-place-model';
import { FileUploadComponent } from '../../../../../../shared/file-upload';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { EditNameModalComponent } from '../../../awareness/modals/edit-name-modal/edit-name-modal.component';
import { UserDetailsModalComponent } from '../../../awareness/modals/user-details-modal/user-details-modal.component';
import { EditDateModalComponent } from '../../../awareness/modals/edit-date-modal/edit-date-modal.component';
import { EditRequestNotesModalComponent } from '../modals/edit-request-notes-modal/edit-request-notes-modal.component';
import { InformativeModificationPreview } from '@shared/models/features/exhibition/informative-modification/informative-modification-preview';
import { InformativePreviewDateModel } from '@shared/models/features/exhibition/informative-modification/informative-date-model -preview';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';
import { PillPaymentTabComponent } from "@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component";
import { DecisionLogTabComponent } from "@features/pages/meeting/shared-meeting-component/decision-log-tab/decision-log-tab.component";
import { ExhibitionModificationDecisionAndAgreementComponent } from "@features/pages/exhibition/shared-exhibtion-component/exhibition-modification-decision-and-agreement/exhibition-modification-decision-and-agreement.component";
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-informative-licensing-officer-edit-request',
  imports: [
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    TabsModule,
    DatePickerModule,
    InputTextModule,
    DatePipe,
    TranslateModule,
    DatePipe,
    CommonModule,
    DecimalPipe,
    FileUploadComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    ExhibitionModificationDecisionAndAgreementComponent,
  ],
  templateUrl: './informative-modification-preview.component.html',
  styleUrl: './informative-modification-preview.component.scss',
})
export class informativeModificationPreviewRequestComponent {
  tabValue: string = '0';
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);
  items: MenuItem[] | undefined;
  routerService = inject(Router);
  home: MenuItem | undefined;

  attendance: any[] = [];
  private route = inject(ActivatedRoute);

  declare informative: InformativePreview;
  declare modificationReason: ReasonModificationModel;
  declare modification: any;
  declare userProfile: userProfile;
  declare modificationDateModel: InformativePreviewDateModel;
  declare modificationPlaceModel: any;
  declare declarationModel: any;
  languageService = inject(LanguageService);

  // File upload arrays for document management
  workplanFiles: any[] = [];
  generalEventPlanFiles: any[] = [];
  eventLocationBookingFiles: any[] = [];

  ngOnInit() {
    const resolved = this.route.snapshot.data['data'];
    console.log('Resolved Data:', resolved);
    this.informative = resolved.informativeModificationModel.informative;
    this.modification = resolved.informativeModificationModel?.informativeModificationModel;
    this.declarationModel = resolved.informativeModificationModel.declarationModel;
    this.modificationDateModel = this.modification.informativeDateModel;
    this.modificationPlaceModel = this.modification.informativePlaceModel;
    this.modificationReason = resolved.informativeModificationModel.reasonModificationModel;
    this.userProfile = this.modification.creationUser || new userProfile();
    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
    this.loadExistingFiles();
  }

  calculateFees(): number {

    let baseFee = 0; 
    if (this.modification.isDateChanged) {
      baseFee += SERVICE_FEES_ENUM.DATE_CHNAGE;
    }
    if (this.modification.isPlaceChanged) {
      baseFee += SERVICE_FEES_ENUM.PLACE_CHNAGE;
    }
    return baseFee;
  }

navigateToParentRequest(): void {
  this.routerService.navigate(['/informative-preview/', this.informative.requestNumber]);
}
  changeDateDialog(): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      model: this.modificationDateModel,
      modificationModel: this.modification,
      modificationId: this.modification.id,
    };
    dialogConfig.width = this.dialogSize.width;
    dialogConfig.maxWidth = this.dialogSize.maxWidth;
    const dialogRef = this.dialog.open(EditDateModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Update the modification model with the returned data
        this.modification = result;
      }
    });
  }
  changeNameDialog(): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      modificationModel: this.modification,
      modificationId: this.modification?.id,
    };
    dialogConfig.width = this.dialogSize.width;
    dialogConfig.maxWidth = this.dialogSize.maxWidth;
    const dialogRef = this.dialog.open(EditNameModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Update the modification model with the returned data
        this.modification = result;
      }
    });
  }
  viewDetailsModal(): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      userProfile: this.userProfile,
    };
    dialogConfig.width = this.dialogSize.width;
    dialogConfig.maxWidth = this.dialogSize.maxWidth;
    const dialogRef = this.dialog.open(UserDetailsModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe();
  }
  viewNotesModal() {
    const dialogRef = this.dialog.open(EditRequestNotesModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
  isEnglish(): boolean {
    return this.languageService?.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH;
  }
  convertDate(date: Date): string | null {
    return convertDate(date, 'g', 'h');
  }

  onDecisionSubmit(decision: any): void {
    console.log('Decision submitted:', decision);
    // Handle decision submission logic here
  }

  onDecisionCancel(): void {
    console.log('Decision canceled');
  }

  onDecisionChange(decision: any): void {
    console.log('Decision changed:', decision);
  }

  // Load existing files from model for display (readonly mode)
  private loadExistingFiles(): void {
    console.log('Loading existing files from modificationPlaceModel:', this.modificationPlaceModel);
    // Load workplan file
    if (this.modificationPlaceModel?.workplanDocId) {
      this.workplanFiles = [
        {
          id: this.modificationPlaceModel.workplanDocId,
          name: this.modificationPlaceModel.workplanDocId,
          attachmentId: this.modificationPlaceModel.workplanDocId,
        },
      ];
    }

    // Load general event plan file
    if (this.modificationPlaceModel?.generalEventPlanDocId) {
      this.generalEventPlanFiles = [
        {
          id: this.modificationPlaceModel.generalEventPlanDocId,
          name: this.modificationPlaceModel.generalEventPlanDocId,
          attachmentId: this.modificationPlaceModel.generalEventPlanDocId,
        },
      ];
    }

    // Load event location booking file
    if (this.modificationPlaceModel?.bokkEventLocationDocId) {
      this.eventLocationBookingFiles = [
        {
          id: this.modificationPlaceModel.bokkEventLocationDocId,
          name: this.modificationPlaceModel.bokkEventLocationDocId,
          attachmentId: this.modificationPlaceModel.bokkEventLocationDocId,
        },
      ];
    }
  }

  // File view/download handlers (for readonly mode)
  onWorkplanFileDownload(file: any): void {
    console.log('Download workplan file:', file);
  }

  onGeneralEventPlanFileDownload(file: any): void {
    console.log('Download general event plan file:', file);
  }

  onEventLocationBookingFileDownload(file: any): void {
    console.log('Download event location booking file:', file);
  }
}
