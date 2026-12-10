import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, GuardResult, StepperApi } from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MultiSelect } from 'primeng/multiselect';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { EventDetails } from '@shared/models/features/exhibition/informative/forms/informativeEventDetails';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { TranslateLabelsService } from '@shared/services/transalate-labels.service';

@Component({
  selector: 'app-event-details',
  imports: [
    InputText,
    TableModule,
    TranslateModule,
    AutoFocusInvalidDirective,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    CommonModule,
    FormsModule,
    DialogModule,
    MultiSelect,
  ],
  templateUrl: './event-details.component.html',
  styleUrl: './event-details.component.scss',
})
export class EventDetailsComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  product = [
    {
      name: 'ggggggggg',
      type: 'ddddddddddddd',
      FkInformativeId: 1,
    },
    {
      name: 'aaaaaaaaaa',
      type: 'wwwwwwwwwwww',
      FkInformativeId: 1,
    },
  ];
  productName = '';
  productType = '';
  model: Informative = new Informative();
  eventDetailsModel = new Informative();
  form!: FormGroup;
  stepper!: StepperApi;
  data: any;
  showLimitModal = false;
  limitMessage = '';
  // this from backend service id
  fkInformativeServiceId = 1;
  levelMediaCoverage: any[] = [];
  selectedMediaCoverage: any[] = [];
  //#endregion

  //#region injection
  private fb = inject(FormBuilder);
  dialog = inject(MatDialog);
  private activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
   translateLabelsService = inject(TranslateLabelsService)

  //#endregion

  ngOnInit() {
    this.product = [];
    const products = this.getControl('productServiceType');
    if (products.value) {
      this.product = [...products.value];
    }
    this.loadMediaCoverage();
    this.loadCheckBoxesWhichCheckedInMediaCoverage();
    this.languageService.languageChanged$.subscribe(() => {
    this.rebuildMediaCoverageLabels();
  });
  }

  //#region getting data
  loadMediaCoverage() {
    this.levelMediaCoverage = [
      ...(this.activatedRoute.snapshot.data['list']?.levelMediaCoverage || []),
    ];
  }
  //#endregion
  //#region handling form
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getPropertyName(optionEn: string, optionAr: string) {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? optionEn
      : optionAr;
  }
  // this to can get the current language and update the labels(WHICH SELECTED IN THE FORM)
 rebuildMediaCoverageLabels() {
    this.levelMediaCoverage = this.translateLabelsService.translateLabelsForMultiSelect(
      this.levelMediaCoverage,
      'lookupAr',
      'lookupEn',
      this.form,
      'informativeMediaCoverageLevels'
    );
  }

  addToProductsList() {
    const name = this.productName.trim();
    const type = this.productType.trim();
    if (!name || !type) {
      return;
    }
    if (this.product.length >= 7) {
      this.openUnableModalExeedNoOfProducts();
      return;
    }
    const newProduct = { name, type, FkInformativeId: this.fkInformativeServiceId };
    this.product.push(newProduct);

    if (this.product.length > 7) {
      this.product.pop();
      this.openUnableModalExeedNoOfProducts();
      return;
    }
    this.getControl('productServiceType').setValue([...this.product]);
    this.productName = '';
    this.productType = '';
  }
  deleteProduct(index: number) {
    this.product.splice(index, 1);
    this.getControl('productServiceType').setValue([...this.product]);
  }
  //#endregion
  //#region Handle (media coverage)
  loadCheckBoxesWhichCheckedInMediaCoverage() {
    if (this.form.get('informativeMediaCoverageLevels')?.value) {
      this.selectedMediaCoverage = this.form.get('informativeMediaCoverageLevels')?.value;
    }
  }
  removeMediaCoverage(item: any) {
    const updated = this.form.value.informativeMediaCoverageLevels.filter(
      (x: any) => x.id !== item.id
    );
    this.selectedMediaCoverage = updated;
    this.form.get('informativeMediaCoverageLevels')?.setValue(updated, { emitEvent: false });
  }
  onChangeMediaCoverage(event: any) {
    this.selectedMediaCoverage = event.value;
    this.form
      .get('informativeMediaCoverageLevels')
      ?.setValue(this.selectedMediaCoverage, { emitEvent: false });
    console.log('Selected:', this.selectedMediaCoverage);
  }
  //#endregion
  async beforeNext(): Promise<boolean> {
    this.form.get('fkServiceId')?.patchValue(SERVICES_ENUM.INFORMATIVE, { emitEvent: false });
    return true;
  }
  //#endregion

  //#region modal dialogs
  openUnableModalExeedNoOfProducts(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.PRODUCTS_LIMIT_EXCEEDED',
      },
    });
  }
  //#endregion
}
