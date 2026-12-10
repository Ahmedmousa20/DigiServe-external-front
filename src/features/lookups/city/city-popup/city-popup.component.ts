import { Component, Inject, inject, OnInit } from '@angular/core';
import { BasePopupComponent } from '@core/abstracts/base-components/base-popup/base-popup.component';
import { City } from '@shared/models/features/lookups/city/city';
import { AlertService } from '@core/services/shared/alert.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { RequiredMarkerDirective } from '../../../../shared/directives/required-marker.directive';
import { ValidationMessagesComponent } from '../../../../shared/validation-message/validation-message.component';
import { CityService } from '@core/services/lookups/city.service';
import { BaseLookupModel } from '../../base-lookup-model';
import { ViewModeEnum } from '@core/enums/view-mode-enum';

@Component({
  selector: 'app-city-popup',
  imports: [
    Select,
    InputTextModule,
    ReactiveFormsModule,
    RequiredMarkerDirective,
    TranslateModule,
    ValidationMessagesComponent,
  ],
  templateUrl: './city-popup.component.html',
  styleUrl: './city-popup.component.scss',
})
export class CityPopupComponent extends BasePopupComponent<City> implements OnInit {
  declare model: City;
  declare form: FormGroup;
  alertService = inject(AlertService);
  service = inject(CityService);
  fb = inject(FormBuilder);
  regions: BaseLookupModel[] | undefined = [];
  isCreateMode = false;
  declare viewMode: ViewModeEnum;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    super();
  }

  get nameArControl() {
    return this.form.get('nameAr') as FormControl;
  }

  get nameControl() {
    return this.form.get('name') as FormControl;
  }

  get regionControl() {
    return this.form.get('fkRegionId') as FormControl;
  }

  override saveFail(error: Error): void {
    // logic after error if there
  }

  override prepareModel(model: City, form: FormGroup): City | Observable<City> {
    this.model = Object.assign(model, { ...form.value });
    return this.model;
  }

  override initPopup() {
    this.model = this.data.model;
    this.regions = this.data.lookups.regions;
    this.viewMode = this.data.viewMode;
    this.isCreateMode = this.viewMode == ViewModeEnum.CREATE;
  }

  override buildForm() {
    this.form = this.fb.group(this.model.buildForm());
  }

  beforeSave(model: City, form: FormGroup) {
    // manipulation before save
    return form.valid;
  }

  afterSave() {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  getPropertyName() {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH ? 'name' : 'nameAr';
  }
}
