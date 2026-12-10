import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Select, SelectModule } from 'primeng/select';
import { InputText, InputTextModule } from 'primeng/inputtext';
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
  selector: 'app-consumptive-category-and-title',
  imports: [InputNumberModule,
    InputText,
    TableModule,
    Select,
    MultiSelectModule,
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
  templateUrl: './consumptive-category-and-title.component.html',
  styleUrl: './consumptive-category-and-title.component.scss'
})
export class ConsumptiveCategoryAndTitleComponent implements OnInit, FormWizardStepComponent {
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
  localMin = 1;

  consumptiveAttendanceType: any[] = [];
  selectedConsumptiveAttendanceType: any[] = [];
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

    if (this.form.get('consumptiveLocalPreviousEventLocation')?.value) {
      this.localEvents = this.form.get('consumptiveLocalPreviousEventLocation')?.value;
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
    if (this.form.get('consumptiveMediaCoverageLevels')?.value) {
      this.selectedMediaCoverage = this.form.get('consumptiveMediaCoverageLevels')?.value;
    }
  }
  loadConsumptiveAttendanceType() {
    this.consumptiveAttendanceType = [
      ...(this.activatedRoute.snapshot.data['list']?.consumptiveAttendanceType || []),
    ];
    if (this.form.get('consumptiveAttendanceType')?.value) {
      this.selectedConsumptiveAttendanceType = this.form.get('consumptiveAttendanceType')?.value;
    }
  }
  loadCountry() {
    this.country = [...(this.activatedRoute.snapshot.data['list']?.country || [])];
  }
  loadCity() {
    this.city = [...(this.activatedRoute.snapshot.data['list']?.city || [])];
  }
  loadPreviousEvents() {
    if (this.form.get('consumptiveLocalPreviousEventLocation')?.value) {
      this.localEvents = this.form.get('consumptiveLocalPreviousEventLocation')?.value;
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
      .get('consumptiveMediaCoverageLevels')
      ?.setValue(this.selectedMediaCoverage, { emitEvent: false });
    console.log('Selected:', this.selectedMediaCoverage);
  }
  removeMediaCoverage(item: any) {
    const updated = this.form.value.consumptiveMediaCoverageLevels.filter(
      (x: any) => x.id !== item.id
    );
    this.selectedMediaCoverage = updated;
    this.form.get('consumptiveMediaCoverageLevels')?.setValue(updated, { emitEvent: false });
  }
  onChangeConsumptiveAttendanceType(event: any) {
    this.selectedConsumptiveAttendanceType = event.value;
    this.form
      .get('consumptiveAttendanceType')
      ?.setValue(this.selectedConsumptiveAttendanceType, { emitEvent: false });
  }
  removeConsumptiveAttendanceType(item: any) {
    const updated = this.form.value.consumptiveAttendanceType.filter(
      (x: any) => x.id !== item.id
    );
    this.selectedConsumptiveAttendanceType = updated;
    this.form.get('consumptiveAttendanceType')?.setValue(updated, { emitEvent: false });
  }

  // handling event reapeted radio button
  handleEventReapeted() {
    this.eventReapetedValue = this.getControl('isRepeated').value as boolean;
  }

  // handle dates higri and gregorian
  convertToHijri() {
    if (!this.form) return;

    const localEventDateGregorian = this.form.get('localEventDateGregorian');

    if (localEventDateGregorian) {
      localEventDateGregorian.valueChanges.subscribe((value) => {
        const hijriDate = value ? convertDate(value, 'g', 'h') : null;
        this.form.get('localEventDateHijri')?.setValue(hijriDate, { emitEvent: false });
      });
    }
  }

  //#region  handle toggling local events
  canAddLocalEvent(): boolean {
    return !!this.getControl('fkcityId').value;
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
      consumptiveLocalPreviousEventLocation: this.localEvents,
    });

    resetControls(this.form, [
      'fkcityId',
      'localEventDateGregorian',
      'localEventDateHijri',
      'localVersionNumber',
    ]);

    this.form.updateValueAndValidity();
  }

  // handle zero logic (LOCAL ONLY)
  handleOccurrencesMinLogic() {
    const localCtrl = this.form.get('eventLocalOccurrencesPerYear');
    if (!localCtrl) return;

    localCtrl.valueChanges.subscribe((_localValue) => {
      this.localMin = 0;
    });
  }

  // -------------------------

  restoreTab() {
    const localCount = this.form.get('eventLocalOccurrencesPerYear')?.value;
    if (localCount > 0) {
      this.tabValue = '0';
    }
  }

  deleteLocalEvent(index: number) {
    if (index < 0 || index >= this.localEvents.length) {
      return;
    }
    this.localEvents.splice(index, 1);
    this.form.patchValue({
      consumptiveLocalPreviousEventLocation: this.localEvents,
    });
  }
  getCityName(fkcityId: number | string): string {
  const entity = this.city.find(e => e.id === fkcityId);
  return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
}
  async beforeNext(): Promise<boolean> {
    this.form.get('fkServiceId')?.patchValue(SERVICES_ENUM.CONSUMPTIVE, { emitEvent: false });
    return true;
  }
  //#endregion

}
