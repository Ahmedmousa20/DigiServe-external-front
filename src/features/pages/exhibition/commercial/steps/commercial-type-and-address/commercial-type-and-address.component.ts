import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { TranslateModule } from '@ngx-translate/core';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { GroupService } from '@core/services/group/group.service';
import { CategoryService } from '@core/services/category/category.service';
import { ActivatedRoute } from '@angular/router';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { convertDate, resetControls } from '@core/utils/general-helper';
import { SERVICES_ENUM } from '@core/enums/services-enum';

@Component({
  selector: 'app-commercial-type-and-address',
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    InputNumberModule,
    TabsModule,
    GenericSelectComponent,
    TranslateModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    DatePipe
  ],
  templateUrl: './commercial-type-and-address.component.html',
  styleUrl: './commercial-type-and-address.component.scss',
})
export class CommercialTypeAndAddressComponent implements OnInit, FormWizardStepComponent {
  tabValue: string = '0';
  value1: number = 50;
  mediaCoverageOptions = [];
  selected!: string;
  attendance: any[] = [];
  isRepeatedEvent: boolean = false;
  form!: FormGroup;
  stepper!: StepperApi;
  economicSectionData: EconomicSection[] = [];
  levelMediaCoverage: any[] = [];
  selectedMediaCoverage: any[] = [];
  eventReapetedValue: boolean = true;
  country: any[] = [];
  city: any[] = [];
  localEvents: any[] = [];
  internationalEvents: any[] = [];
  localMin = 0;
  internationalMin = 0;
  internationalEventDateGregorian = ""
  allDatesBeforeToday: Date = new Date(new Date().setDate(new Date().getDate() - 1));

  //#region Injected Dependencies
  economicSectionService = inject(EconomicSectionService);
  groupService = inject(GroupService);
  categoryService = inject(CategoryService);
  activatedRoute = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  languageService = inject(LanguageService);
  //#endregion

  ngOnInit() {
    this.attendance = [{}];
    debugger;
    if (this.form.get(' commercialLocalPreviousEventLocation')?.value) {
      this.localEvents = this.form.get(' commercialLocalPreviousEventLocation')?.value;
    }
    if (this.form.get(' commercialInternationalPreviousEventLocation')?.value) {
      this.internationalEvents = this.form.get(' commercialInternationalPreviousEventLocation')?.value;
    }
    this.economicSectionData = this.activatedRoute.snapshot.data['list']?.['ecnomicSection'];
    this.loadMediaCoverage();
    this.loadCountry();
    this.loadCity();
    this.handleEventReapeted();
    this.handleOccurrencesMinLogic();
    this.convertToHijri();
    this.restoreTab();
    this.loadPreviousEvents();
  }
  //#region Getting data
  getGroupClassification = (EcnomicSectionId: number) => {
    return this.groupService.getGroupingBySectionId(EcnomicSectionId);
  };
  getCategory = (GroupClassificationId: number) => {
    return this.categoryService.getCategoryByGroupId(GroupClassificationId);
  };
  loadMediaCoverage() {
    this.levelMediaCoverage = [
      ...(this.activatedRoute.snapshot.data['list']?.levelMediaCoverage || []),
    ];
    if(this.form.get('commercialMediaCoverageLevels')?.value){
      this.selectedMediaCoverage = this.form.get('commercialMediaCoverageLevels')?.value;
    }
  }
  loadCountry() {
    this.country = [...(this.activatedRoute.snapshot.data['list']?.country || [])];
  }
  loadCity() {
    this.city = [...(this.activatedRoute.snapshot.data['list']?.city || [])];
  }
  loadPreviousEvents() {
   if(this.form.get('commercialLocalPreviousEventLocation')?.value){
    this.localEvents = this.form.get('commercialLocalPreviousEventLocation')?.value;
   }
   if(this.form.get('commercialInternationalPreviousEventLocation')?.value){
    this.internationalEvents = this.form.get('commercialInternationalPreviousEventLocation')?.value;
   }
  }
  //#endregion

  //#region handle form logic
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getPropertyName(optionEn: string, optionAr: string) {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? optionEn
      : optionAr;
  }
  onChangeMediaCoverage(event: any) {
    this.selectedMediaCoverage = event.value;
    this.form
      .get('commercialMediaCoverageLevels')
      ?.setValue(this.selectedMediaCoverage, { emitEvent: false });
    console.log('Selected:', this.selectedMediaCoverage);
  }
  removeMediaCoverage(item: any) {
    const updated = this.form.value.commercialMediaCoverageLevels.filter(
      (x: any) => x.id !== item.id
    );
    this.selectedMediaCoverage = updated;
    this.form.get('commercialMediaCoverageLevels')?.setValue(updated, { emitEvent: false });
  }
  // handling event reapeted radio button
  handleEventReapeted() {
    this.eventReapetedValue = this.getControl('isRepeated').value as boolean;
  }
  // handle dates higri and gregorian
  convertToHijri() {
    if (!this.form) return;

    const localEventDateGregorian = this.form.get('localEventDateGregorian');
    const internationalEventDateGregorian = this.form.get('internationalEventDateGregorian');

    if (localEventDateGregorian) {
      localEventDateGregorian.valueChanges.subscribe((value) => {
        const hijriDate = value ? convertDate(value, 'g', 'h') : null;
        this.form.get('localEventDateHijri')?.setValue(hijriDate, { emitEvent: false });
      });
    }
    if (internationalEventDateGregorian) {
      internationalEventDateGregorian.valueChanges.subscribe((value) => {
        const hijriDate = value ? convertDate(value, 'g', 'h') : null;
        this.form.get('internationalEventDateHijri')?.setValue(hijriDate, { emitEvent: false });
      });
    }
  }
  //#region  handle toggling international and local events
  canAddLocalEvent(): boolean {
    return !!this.getControl('fkcityId').value;
  }
  canAddInternationalEvent(): boolean {
    return !!this.getControl('fkcountryId').value;
  }
  addLocalEvent() {
    if (!this.canAddLocalEvent()) {
      return;
    }
    const newItem = {
      fkcityId: this.form.get('fkcityId')?.value,
      localEventDateGregorian: this.form.get('localEventDateGregorian')?.value,
      localEventDateHijri: this.form.get('localEventDateHijri')?.value,
      localVersionNumber: String(this.getControl('localVersionNumber').value ?? '').trim() || null,
    };

    this.localEvents.push(newItem);

    this.form.patchValue({
       commercialLocalPreviousEventLocation: this.localEvents,
    });
    resetControls(this.form, [
      'fkcityId',
      'localEventDateGregorian',
      'localEventDateHijri',
      'localVersionNumber',
    ]);
    this.form.updateValueAndValidity();
  }

  // handle zero logic
  handleOccurrencesMinLogic() {
    const localCtrl = this.form.get('eventLocalOccurrencesPerYear');
    const internationalCtrl = this.form.get('eventUInternationalOccurrencesPerYear');

    if (!localCtrl || !internationalCtrl) return;

    localCtrl.valueChanges.subscribe((localValue) => {
      if (localValue === 0) {
        this.internationalMin = 1;
       this.tabValue = '1';
      } else {
        this.internationalMin = 0;
      }
    });

    internationalCtrl.valueChanges.subscribe((internationalValue) => {
      if (internationalValue === 0) {
        this.localMin = 1;
      } else {
        this.localMin = 0;
      }
    });
  }

  // -------------------------

 restoreTab() {
  const localCount = this.form.get('eventLocalOccurrencesPerYear')?.value;
  const internationalCount = this.form.get('eventUInternationalOccurrencesPerYear')?.value;
  if (this.form.touched && this.form.hasError('localPreviousEventsCountMismatch')) {
    this.tabValue = '0';
  } else if (this.form.touched && this.form.hasError('internationalPreviousEventsCountMismatch')) {
    this.tabValue = '1';
  } else if (localCount > 0) {
    this.tabValue = '0';
  } else if (internationalCount > 0) {
    this.tabValue = '1';
  }
}

  addInternationalEvent() {
    if (!this.canAddInternationalEvent()) {
      return;
    }
    const newItem = {
      fkcountryId: this.form.get('fkcountryId')?.value,
      internationalEventDateGregorian: this.form.get('internationalEventDateGregorian')?.value,
      internationalEventDateHijri: this.form.get('internationalEventDateHijri')?.value,
      internationalVersionNumber: String(this.getControl('internationalVersionNumber').value ?? '').trim() || null,
    };

    this.internationalEvents.push(newItem);
    this.form.patchValue({
       commercialInternationalPreviousEventLocation: this.internationalEvents,
    });
    resetControls(this.form, [
      'fkcountryId',
      'internationalEventDateGregorian',
      'internationalEventDateHijri',
      'internationalVersionNumber',
    ]);
    this.form.updateValueAndValidity();
  }
  deleteLocalEvent(index: number) {
    if (index < 0 || index >= this.localEvents.length) {
      return;
    }
    this.localEvents.splice(index, 1);
    this.form.patchValue({
       commercialLocalPreviousEventLocation: this.localEvents,
    });
  }

  deleteInternationalEvent(index: number) {
    if (index < 0 || index >= this.internationalEvents.length) {
      return;
    }

    this.internationalEvents.splice(index, 1);

    this.form.patchValue({
       commercialInternationalPreviousEventLocation: this.internationalEvents,
    });

    this.form.updateValueAndValidity();
  }
    getCityName(fkcityId: number | string): string {
  const entity = this.city.find(e => e.id === fkcityId);
  return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
}
getCountryName(fkcountryId: number | string): string {
  const entity = this.country.find(e => e.id === fkcountryId);
  return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
}
  async beforeNext(): Promise<boolean> {
    this.form.get('fkServiceId')?.patchValue(SERVICES_ENUM.COMMERCIAL, { emitEvent: false });
    return true;
  }

  //#endregion
}
