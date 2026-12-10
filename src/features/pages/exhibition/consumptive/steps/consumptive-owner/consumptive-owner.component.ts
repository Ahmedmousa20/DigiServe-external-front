import { Component, inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
import { TranslateLabelsService } from '@shared/services/transalate-labels.service';
import { AddNewManagerModalComponent } from '@features/pages/exhibition/informative/steps/event-owner-details/add-new-manager-modal/add-new-manager-modal.component';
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
  selector: 'app-consumptive-owner',
  imports: [ InputNumber,
    Select,
    TranslateModule,
    AutoFocusInvalidDirective,
    AutoPlaceholderDirective,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    EventManagerComponent,
    InputText,
    FileUploadComponent,],
  templateUrl: './consumptive-owner.component.html',
  styleUrl: './consumptive-owner.component.scss',
})
export class ConsumptiveOwnerComponent implements OnInit , FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  model: Informative = new Informative();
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
  translateLabelsService = inject(TranslateLabelsService);
  //#endregion

  ngOnInit() {
    this.loadManger();
    if (this.form.get('mangersData')?.value)
      this.managers = this.form.get('mangersData')?.value ?? ([] as Manager[]);
    if (this.form.get('fkEventManagerId'))
      this.selectedManager =
        this.managers.find((m) => m.id == this.form.get('fkEventManagerId')?.value) ?? null;

    this.onChangeGovernment(this.form.get('isEventOwnerGovernmentOrOther')?.value as boolean);
    this.onChangeKingidom(this.form.get('isInsideKingdom')?.value as boolean);
     this.rebuildLabelsMangers();
      this.languageService.languageChanged$.subscribe(() => {
    this.rebuildLabelsMangers();
  });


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
  //#region language label translate
rebuildLabelsMangers() {
    this.managers = this.translateLabelsService.translateLabelsForMultiSelect(
      this.managers,
      'fullNameAr',
      'fullNameEn',
      this.form,
      'mangersData'
    );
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

  onChangeGovernment(event : any) {
  const isGovernment =
   this.getControl('isEventOwnerGovernmentOrOther').value as boolean;
  if (!isGovernment) {
    setRequiredForControls(this.ownerDetailsControls, false);
    setRequiredForControls(this.attachment, false);
    // whole entity section is hidden: drop its values so hidden invalid data can't block submission
    if (event instanceof Event) this.resetControls([...this.ownerDetailsControls, this.form.get('unifiedNumber')]);
    return;
  }
  setRequiredForControls(this.ownerDetailsControls, false);
  setRequiredForControls(this.attachment, true);
}

  onChangeKingidom(event : any) {
  const isGovernment =
    this.getControl('isEventOwnerGovernmentOrOther').value as boolean;

  if (!isGovernment) {
    setRequiredForControls(this.ownerDetailsControls, false);
    setRequiredForControls(this.attachment, false);
    return;
  }
  const isInsideKingdom =
    this.getControl('isInsideKingdom').value as boolean;
  if (isInsideKingdom) {
    setRequiredForControls(this.ownerDetailsControls, false);
    // outside-KSA fields are hidden now: clear them so their pattern/length validators can't block submission
    if (event instanceof Event) this.resetControls(this.ownerDetailsControls);
  } else {
    setRequiredForControls(this.ownerDetailsControls, true);
    if (event instanceof Event) this.resetControls([this.form.get('unifiedNumber')]);
  }
}

  /** Clears values of controls belonging to a hidden section (only on user-triggered changes). */
  private resetControls(ctrls: (AbstractControl | null | undefined)[]) {
    ctrls.forEach((ctrl) => ctrl?.reset(null, { emitEvent: false }));
  }


  async beforeNext(): Promise<boolean> {

    return true;
  }

  private get ownerDetailsControls() {
    return [
      this.form.get('ownerEntityName'),
      this.form.get('responsiblePersonName'),
      this.form.get('mobileNumber'),
      this.form.get('email'),
      this.form.get('businessActivity'),
    ];
  }


  private get attachment() {
    return [
      this.form.get('authorizationLetterAttachmentDocId'),
    ];
  }
  //#endregion
}
