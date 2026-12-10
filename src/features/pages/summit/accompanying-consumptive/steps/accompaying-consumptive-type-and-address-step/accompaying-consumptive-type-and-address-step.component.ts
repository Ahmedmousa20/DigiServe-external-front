import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule, DatePipe } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { GroupService } from '@core/services/group/group.service';
import { CategoryService } from '@core/services/category/category.service';
import { ActivatedRoute } from '@angular/router';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import {
  convertDate,
  formatDateToISO,
  resetControls,
  toggleRequiredValidationByFlag,
} from '@core/utils/general-helper';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { SERVICES_ENUM } from '@core/enums/services-enum';

/**
 * On `summitLocalPreviousEventLocation`: its row count must equal `eventLocalOccurrencesPerYear`.
 * Skipped while that control is disabled (event not repeated), empty (its own `required` shows)
 * or 0 (the local tab is hidden then). Same rule as the shared summit event data step.
 * One shared reference so re-opening the step doesn't stack the validator.
 */
const LOCAL_EVENTS_MATCH_COUNT: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const countCtrl = control.parent?.get('eventLocalOccurrencesPerYear');
  if (!countCtrl || countCtrl.disabled) return null;
  const raw = countCtrl.value;
  if (raw === null || raw === undefined || raw === '') return null;
  const expected = Number(raw);
  if (!Number.isFinite(expected) || expected <= 0) return null;
  const actual = Array.isArray(control.value) ? control.value.length : 0;
  return actual === expected ? null : { previousEventsCountMismatch: { expected, actual } };
};

@Component({
  selector: 'app-type-and-address',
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
  templateUrl: './accompaying-consumptive-type-and-address-step.component.html',
  styleUrl: './accompaying-consumptive-type-and-address-step.scss',
})
export class AccompanyingConsumptiveTypeAndAddressComponent implements OnInit, FormWizardStepComponent {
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
  dialog = inject(MatDialog);
  translate = inject(TranslateService);
  private cd = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  //#endregion

  ngOnInit() {
    this.attendance = [{}];
    if (this.form.get(' summitLocalPreviousEventLocation')?.value) {
      this.localEvents = this.form.get(' summitLocalPreviousEventLocation')?.value;
    }
    if (this.form.get(' summitInternationalPreviousEventLocation')?.value) {
      this.internationalEvents = this.form.get(' summitInternationalPreviousEventLocation')?.value;
    }
    this.economicSectionData = this.activatedRoute.snapshot.data['list']?.['ecnomicSection'];
    this.loadMediaCoverage();
    this.loadCountry();
    this.loadCity();
    this.handleEventReapeted();
    this.convertToHijri();
    this.handleEventReapeted();
    this.loadPreviousEvents();
    this.setupPreviousEventsCountValidation();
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

    if(this.form.get('summitMediaCoverageLevels')?.value){
      this.selectedMediaCoverage = this.form.get('summitMediaCoverageLevels')?.value;
    }
  }
  loadCountry() {
    this.country = [...(this.activatedRoute.snapshot.data['list']?.country || [])];
  }
  loadCity() {
    this.city = [...(this.activatedRoute.snapshot.data['list']?.city || [])];
  }
  loadPreviousEvents() {
   if(this.form.get('summitLocalPreviousEventLocation')?.value){
    this.localEvents = this.form.get('summitLocalPreviousEventLocation')?.value;
   }
   if(this.form.get('summitInternationalPreviousEventLocation')?.value){
    this.internationalEvents = this.form.get('summitInternationalPreviousEventLocation')?.value;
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
  isCurrentLangEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  onChangeMediaCoverage(event: any) {
    this.selectedMediaCoverage = event.value;
    this.form
      .get('summitMediaCoverageLevels')
      ?.setValue(this.selectedMediaCoverage, { emitEvent: false });
    console.log('Selected:', this.selectedMediaCoverage);
  }
  removeMediaCoverage(item: any) {
    const updated = this.form.value.summitMediaCoverageLevels.filter(
      (x: any) => x.id !== item.id
    );
    this.selectedMediaCoverage = updated;
    this.form.get('summitMediaCoverageLevels')?.setValue(updated, { emitEvent: false });
  }
  // handling event reapeted radio button
  handleEventReapeted() {
    this.eventReapetedValue = this.getControl('isRepeated').value as boolean;
    if (this.eventReapetedValue === false) {
      this.localEvents = [];
      this.form.patchValue({
        eventLocalOccurrencesPerYear: null,
        summitLocalPreviousEventLocation: this.localEvents,
        fkcityId: null,
        localEventDateGregorian: null,
        localEventDateHijri: null,
        localVersionNumber: null,
      });
    }
    toggleRequiredValidationByFlag(
      [
        this.form.get('eventLocalOccurrencesPerYear'),
        this.form.get('eventUInternationalOccurrencesPerYear'),
      ],[],this.eventReapetedValue
    )
    // The occurrences control was enabled/disabled silently above.
    this.form.get('summitLocalPreviousEventLocation')?.updateValueAndValidity({ emitEvent: false });
  }

  // Rows added in the local tab must equal the local occurrences: shown inside the tab.
  private setupPreviousEventsCountValidation() {
    const list = this.form.get('summitLocalPreviousEventLocation');
    const count = this.form.get('eventLocalOccurrencesPerYear');
    if (!list || !count) return;
    if (!list.hasValidator(LOCAL_EVENTS_MATCH_COUNT)) list.addValidators(LOCAL_EVENTS_MATCH_COUNT);
    list.updateValueAndValidity({ emitEvent: false });
    count.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      list.updateValueAndValidity({ emitEvent: false });
      this.cd.markForCheck();
    });
  }

  hasPreviousEventsCountError(): boolean {
    const list = this.form.get('summitLocalPreviousEventLocation');
    return !!list?.touched && !!list.errors?.['previousEventsCountMismatch'];
  }
  // handle dates higri and gregorian
  convertToHijri() {
    if (!this.form) return;

    const localEventDateGregorian = this.form.get('localEventDateGregorian');
    const internationalEventDateGregorian = this.form.get('internationalEventDateGregorian');

    if (localEventDateGregorian) {
      localEventDateGregorian.valueChanges.subscribe((value) => {
        if (value) {
          const hijriDate = convertDate(value, 'g', 'h');
          this.form.get('localEventDateHijri')?.setValue(hijriDate, { emitEvent: false });
        }
      });
    }
    if (internationalEventDateGregorian) {
      internationalEventDateGregorian.valueChanges.subscribe((value) => {
        if (value) {
          const hijriDate = convertDate(value, 'g', 'h');
          this.form.get('internationalEventDateHijri')?.setValue(hijriDate, { emitEvent: false });
        }
      });
    }
  }
  //#region  handle toggling international and local events
  canAddLocalEvent(): boolean {
   const maxAllowed = this.form.get('eventLocalOccurrencesPerYear')?.value || 0;
    if (!this.checkMaxLimitToInsertInArray(this.localEvents, maxAllowed, 'VALIDATION.CITIES_COUNT_NOT_MATCH_EVENT_REPEAT')) {
      return false;
    }
    return !!(
      this.form.value.fkcityId &&
      this.form.value.localEventDateGregorian &&
      this.form.value.localEventDateHijri &&
      this.form.value.localVersionNumber
    );
  }

  addLocalEvent() {
    if (!this.canAddLocalEvent()) {
      return;
    }
    const newItem = {
      fkcityId: this.form.get('fkcityId')?.value,
      localEventDateGregorian:formatDateToISO( this.form.get('localEventDateGregorian')?.value ),
      localEventDateHijri: this.form.get('localEventDateHijri')?.value,
      localVersionNumber: this.form.get('localVersionNumber')?.value,
    };

    this.localEvents.push(newItem);

    this.form.patchValue({
       summitLocalPreviousEventLocation: this.localEvents,
    });
    resetControls(this.form, [
      'fkcityId',
      'localEventDateGregorian',
      'localEventDateHijri',
      'localVersionNumber',
    ]);
    this.form.updateValueAndValidity();
  }
  deleteLocalEvent(index: number) {
    if (index < 0 || index >= this.localEvents.length) {
      return;
    }
    this.localEvents.splice(index, 1);
    this.form.patchValue({
       summitLocalPreviousEventLocation: this.localEvents,
    });
  }

  getCityName(fkcityId: number | string): string {
  const entity = this.city.find(e => e.id === fkcityId);
  return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
}
  //#region HANDLE MAX LIMIT TO INSERET IN ARRAY LOCAL AND INTERNATIONAL
  checkMaxLimitToInsertInArray(
    currentList: any[],
    maxAllowed: number,
    messageKey: string
  ): boolean {
    debugger
    if (currentList.length >= maxAllowed) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: this.translate.instant('VALIDATION.CANNOT_COMPLETE_REQUEST'),
          message: this.translate.instant(messageKey),
        },
      });
      return false;
    }
    return true;
  }
  //#endregion
  //#endregion
  async beforeNext(): Promise<boolean> {
    const isRepeated = this.getControl('isRepeated').value as boolean;
    if (isRepeated) {
      const localOccurrences = this.form.get('eventLocalOccurrencesPerYear')?.value;
      if (localOccurrences === null || localOccurrences === undefined) {
        this.dialog.open(GenericModalAlertComponent, {
          width: '400px',
          data: { title: 'خطأ', message: 'من فضلك أدخل عدد تكرار إقامة الفعالية محلياً' },
        });
        return false;
      }



      // Rows vs occurrences: inline error inside the local tab, not a popup.
      // Re-checked here in case the form was validated before the step wired its listeners.
      const local = this.form.get('summitLocalPreviousEventLocation');
      local?.updateValueAndValidity({ emitEvent: false });
      if (local?.errors?.['previousEventsCountMismatch']) {
        local.markAsTouched();
        this.tabValue = '0';
        this.cd.markForCheck();
        return false;
      }
    }

    return true;
  }

  //#endregion
}
