import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DialogRef } from '@angular/cdk/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { AlertService } from '@core/services/shared/alert.service';
import { MatDialogRef } from '@angular/material/dialog';
import { EventManagerModal } from '@shared/models/features/exhibition/informative/forms/informativeEventManagerModal';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@core/enums/main-enum';

@Component({
  selector: 'app-add-new-manager-modal',
  imports: [
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    TabsModule,
    TableModule,
    PaginatorModule,
    DatePickerModule,
    FormsModule,
    Select,
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    ValidationMessagesComponent,
  ],
  templateUrl: './add-new-manager-modal.component.html',
  styleUrl: './add-new-manager-modal.component.scss',
})
export class AddNewManagerModalComponent {
  //#region variables
  model: EventManagerModal = new EventManagerModal();
  form!: FormGroup;
  declare direction: LAYOUT_DIRECTION_ENUM;
  genderData: any[] = [];
  documentTypeData: any[] = [];
  nationalityData: any[] = [];
  educationLevelData: any[] = [];

  //#endregion

  //#endregion Dp
  private fb = inject(FormBuilder);
  languageService = inject(LanguageService);
  dialogRef = inject(MatDialogRef);
  informativeService = inject(InformativeService);
  lookupService = inject(RegionService);
  alertsService = inject(AlertService);
  enumService = inject(EnumValueService);
  //#endregion

  ngOnInit() {
  if (!this.model) {
    this.model = new EventManagerModal();
  }

  this.form = this.fb.group(
    this.model.buildForm()
  );
      this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;
    this.loadGender();
    this.loadDocumentType();
    this.loadNationality();
    this.loadEducationLevel();
    this.configOfMatDialog();
  }

  close() {
    this.dialogRef.close();
  }
  // this.dialogRef.close(managerData);

  //#region form handling
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
   getPropertyName(optionEn: string, optionAr: string) {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? optionEn
      : optionAr;
  }
  //#endregion

  //#region getting data
  // genral fn to dynamic lookup call instead make same fn for every lookup
  loadLookup(
    target: 'genderData'  | 'documentTypeData' | 'nationalityData' | 'educationLevelData',
    lookupId: LOOKUP_TYPE_ENUM
  ) {
    this.lookupService.getLookupTypeId(lookupId).subscribe({
      next: (res: any) => {
        console.log(res);
        (this as any)[target] = res;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
  
  loadGender() {
    this.enumService.getEnumValuesByFkEnumMain(MAIN_ENUM.GENGER).subscribe({
      next: (res: any) => {
        this.genderData = res;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  loadDocumentType() {
    this.loadLookup('documentTypeData', LOOKUP_TYPE_ENUM.DOCUMENT_TYPE);
  }

  loadNationality() {
    this.loadLookup('nationalityData', LOOKUP_TYPE_ENUM.NATIONALITY);
  }

  loadEducationLevel() {
    this.loadLookup('educationLevelData', LOOKUP_TYPE_ENUM.EDUCATIONAL_LEVEL);
  }

  // loadDocumentType() {
  //   this.enumService.getEnumValuesByFkEnumMain(MAIN_ENUM.DOCUMENT_TYPE_ENUM).subscribe(res => {
  //     this.documentTypeData = res;
  //     });
  // }

  //#endregion
  addManger() {
    if(this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.informativeService
      .addManager(this.form.value)
      .subscribe({
        next: (res: any) => {
           const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
          this.alertsService.showSuccessMessage(successObject);
          this.dialogRef.close(res);
          console.log(res);
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }
  //#region handle prevent close modal
    configOfMatDialog() {
    this.dialogRef.disableClose = true;
  }
}
