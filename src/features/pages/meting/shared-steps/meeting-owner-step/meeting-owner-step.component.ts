  import { Component, inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { EventManagerComponent } from '@shared/components/managers';
import { LanguageService } from '@core/services/shared/language.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { InputText } from 'primeng/inputtext';
import { EventOwner } from '@shared/models/features/workshop/forms';
import { setRequiredForControls, toggleRequiredValidationByFlag } from '@core/utils/general-helper';
import { FileUploadComponent, FileUploadItem, ValidationError } from '@shared/file-upload';
import { EventOwnerInformative } from '@shared/models/features/exhibition/informative/forms/informativeEventOwner';
import { AddNewManagerModalComponent } from '@features/pages/exhibition/informative/steps/event-owner-details/add-new-manager-modal/add-new-manager-modal.component';
import { Forum } from '@shared/models/features/summit/forum/forum';

export interface Manager {
  id: number;
  fkDocumentTypeId: number | string;
  documentNumber: string;
  fullNameAr: string;
  fkNationalityId: number | string;
  fkGanderId: number | string;
  phoneNumber: string;
  replacementPhoneNumber: string;
  email: string;
  fkEducationLevelId: number | string;
  fullNameEn: string;
}

@Component({
  selector: 'app-meeting-owner-step',
  standalone: true,
  imports: [InputNumber,
    Select,
    TranslateModule,
    AutoFocusInvalidDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    EventManagerComponent,
    InputText,
    FileUploadComponent,],
  templateUrl: './meeting-owner-step.component.html',
  styleUrl: './meeting-owner-step.scss',
})
export class MeetingOwnerStepComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  model: Forum = new Forum();
  owner = new EventOwnerInformative();
  selectedManager: Manager | null = null;
  managers: Manager[] = [];
  hasEventOwner: boolean = false;
  hasInsideKingdom: boolean = false;

  value1: number = 50;
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  //#endregion
  //#region  injection
  dialog = inject(MatDialog);
  informativeService = inject(InformativeService);
  private fb = inject(FormBuilder);
  languageService = inject(LanguageService);
  getPropretyArAndEn = this.languageService.getPropretyArAndEnDynamic;
  //#endregion

  ngOnInit() {
    this.loadManger();
    if (this.form.get('mangersData')?.value)
      this.managers = this.form.get('mangersData')?.value ?? ([] as Manager[]);
    if (this.form.get('fkEventManagerId'))
      this.selectedManager =
        this.managers.find((m) => m.id == this.form.get('fkEventManagerId')?.value) ?? null;

    this.onChangeGovernment(this.form.get('isGovernmentAgency')?.value as boolean);
    this.onChangeKingidom(this.form.get('insideTheKingdom')?.value as boolean);
  }
  //#region get data
  loadManger() {
    this.informativeService.getManager().subscribe({
      next: (res: any) => {
        if (res.data.length == 0) return;
        this.form.get('mangersData')?.setValue(res.data);
        this.managers = this.form.get('mangersData')?.value;

        if (this.form.get('fkEventManagerId')?.value) {
          this.selectedManager =
            this.managers.find((m) => m.id == this.form.get('fkEventManagerId')?.value) ?? null;
          this.form.get('fkEventManagerId')?.setValue(this.selectedManager?.id);
        }
      },
      error: (err) => {
      },
    });
  }
  //#endregion

  //#region form handling
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getPropertyName() {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
      ? 'fullNameEn'
      : 'fullNameAr';
  }
  onManagerSelected(event: any) {
    const selectedId = event.value;
    this.selectedManager = this.managers.find((m) => m.id == selectedId) ?? null;
    this.form.get('fkEventManagerId')?.patchValue(this.selectedManager?.id, { emitEvent: false });
    // here i catch object from array of mangers which fill select
  }
  openAddNewManagerModal(): void {
    const dialogRef = this.dialog.open(AddNewManagerModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe((newManager) => {
      if (newManager) {
        this.form.get('mangersData')?.setValue([...this.managers, newManager.data]);
        this.managers = this.form.get('mangersData')?.value;
      }
    });
  }
  //#endregion

  onChangeGovernment(event: any) {
    this.applyOwnerSectionState();
  }

  onChangeKingidom(event: any) {
    const attachmentControl = this.getControl('attachmentUrl');
    if (event instanceof Event && attachmentControl.value) {
      attachmentControl.setValue(null);
      attachmentControl.markAsPristine();
      attachmentControl.markAsUntouched();
    }
    this.applyOwnerSectionState();
  }

  /**
   * Required rules follow the two questions, and the fields of the sections they hide are cleared:
   * a hidden field keeps its length/format rules, so an old invalid value would block the submit
   * on this step with nothing on screen to fix.
   */
  private applyOwnerSectionState() {
    // Same conditions as the template's @if blocks
    const isGovernment = !!this.getControl('isGovernmentAgency').value;
    const insideTheKingdom = this.getControl('insideTheKingdom').value;
    const showsUnifiedNumber = isGovernment && insideTheKingdom == true;
    const showsOutsideKingdomDetails = isGovernment && insideTheKingdom == false;

    setRequiredForControls(this.ownerDetailsControls, showsOutsideKingdomDetails);
    setRequiredForControls(this.attachment, isGovernment);

    const hiddenControls = [
      ...(showsOutsideKingdomDetails ? [] : this.ownerDetailsControls),
      ...(showsUnifiedNumber ? [] : [this.form.get('unifiedNumber')]),
      ...(isGovernment ? [] : this.attachment),
    ];
    hiddenControls.forEach((control) => {
      if (!control || control.value === null || control.value === undefined) return;
      control.setValue(null);
      control.markAsPristine();
      control.markAsUntouched();
    });
  }


  async beforeNext(): Promise<boolean> {

    return true;
  }

  private get ownerDetailsControls() {
    return [
      this.form.get('ownerName'),
      this.form.get('officialAssigneeName'),
      this.form.get('phoneNumber'),
      this.form.get('email'),
      this.form.get('commercialActivityName'),
    ];
  }


  private get attachment() {
    return [
      this.form.get('attachmentUrl'),
    ];
  }
  //#endregion
}
