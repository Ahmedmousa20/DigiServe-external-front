import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { merge } from 'rxjs';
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
import { EventDefinitionHeaderToServiceComponent } from '@shared/event-definition-header-to-service/event-definition-header-to-service.component';
import {
  isBlankValue,
  requiredWhileListIncompleteValidator,
} from '@shared/validators/custom-validators';

const LOCAL_ENTRY_KEYS = ['fkcityId', 'localVersionNumber', 'localEventDateGregorian'];
const INTERNATIONAL_ENTRY_KEYS = [
  'fkcountryId',
  'internationalVersionNumber',
  'internationalEventDateGregorian',
];

/**
 * On a previous-events list control: its row count must equal the occurrences entered in
 * `countControlName`. Skipped while that control is disabled (event not repeated), empty
 * (its own `required` shows) or 0 (the tab holding the list is hidden then).
 */
function previousEventsMatchCount(countControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const countCtrl = control.parent?.get(countControlName);
    if (!countCtrl || countCtrl.disabled) return null;
    const raw = countCtrl.value;
    if (raw === null || raw === undefined || raw === '') return null;
    const expected = Number(raw);
    if (!Number.isFinite(expected) || expected <= 0) return null;
    const actual = Array.isArray(control.value) ? control.value.length : 0;
    return actual === expected ? null : { previousEventsCountMismatch: { expected, actual } };
  };
}
// Shared references so re-opening the step doesn't stack the validators.
const LOCAL_EVENTS_MATCH_COUNT = previousEventsMatchCount('eventLocalOccurrencesPerYear');
const INTERNATIONAL_EVENTS_MATCH_COUNT = previousEventsMatchCount(
  'eventUInternationalOccurrencesPerYear'
);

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
    DatePipe,
    EventDefinitionHeaderToServiceComponent,
  ],
  templateUrl: './summit-type-and-address-step.component.html',
  styleUrl: './summit-type-and-address-step.scss',
})
export class SummitTypeAndAddressComponent implements OnInit, FormWizardStepComponent {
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
  internationalEventDateGregorian = '';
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
    this.setupEntryValidation(
      LOCAL_ENTRY_KEYS,
      'summitLocalPreviousEventLocation',
      'eventLocalOccurrencesPerYear'
    );
    this.setupEntryValidation(
      INTERNATIONAL_ENTRY_KEYS,
      'summitInternationalPreviousEventLocation',
      'eventUInternationalOccurrencesPerYear'
    );
    this.attendance = [{}];
    this.localEvents = this.form.get('summitLocalPreviousEventLocation')?.value || [];
    this.internationalEvents =
      this.form.get('summitInternationalPreviousEventLocation')?.value || [];

    this.form.get('summitLocalPreviousEventLocation')?.valueChanges.subscribe((value) => {
      this.localEvents = value || [];
    });
    this.form.get('summitInternationalPreviousEventLocation')?.valueChanges.subscribe((value) => {
      this.internationalEvents = value || [];
    });
    this.economicSectionData = this.activatedRoute.snapshot.data['list']?.['ecnomicSection'];
    this.loadMediaCoverage();
    this.loadCountry();
    this.loadCity();
    this.handleEventReapeted();
    this.handleOccurrencesMinLogic();
    this.setupPreviousEventsCountValidation();
    this.convertToHijri();
    this.restoreTab();
    this.handleEventReapeted();
    this.loadPreviousEvents();
    var x = this.form.get('eventLocalOccurrencesPerYear')?.value
    var y=this.form.get('eventUInternationalOccurrencesPerYear')?.value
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

    if (this.form.get('summitMediaCoverageLevels')?.value) {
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
    if (this.form.get('summitLocalPreviousEventLocation')?.value) {
      this.localEvents = this.form.get('summitLocalPreviousEventLocation')?.value;
    }
    if (this.form.get('summitInternationalPreviousEventLocation')?.value) {
      this.internationalEvents = this.form.get('summitInternationalPreviousEventLocation')?.value;
    }
  }

  getCityName(fkcityId: number | string): string {
    const entity = this.city.find((e) => e.id === fkcityId);
    return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
  }

  getCountryName(fkcountryId: number | string): string {
    const entity = this.country.find((e) => e.id === fkcountryId);
    return entity ? this.getPropertyName(entity.lookupEn, entity.lookupAr) : '';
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
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
  };

  onChangeMediaCoverage(event: any) {
    this.selectedMediaCoverage = event.value;
    this.form
      .get('summitMediaCoverageLevels')
      ?.setValue(this.selectedMediaCoverage, { emitEvent: false });
    console.log('Selected:', this.selectedMediaCoverage);
  }
  removeMediaCoverage(item: any) {
    const updated = this.form.value.summitMediaCoverageLevels.filter((x: any) => x.id !== item.id);
    this.selectedMediaCoverage = updated;
    this.form.get('summitMediaCoverageLevels')?.setValue(updated, { emitEvent: false });
  }
  // handling event reapeted radio button
  handleEventReapeted() {
    this.eventReapetedValue = this.getControl('isRepeated').value as boolean;
    if (this.eventReapetedValue === false) {
      this.localEvents = [];
      this.internationalEvents = [];
      this.form.patchValue({
        eventLocalOccurrencesPerYear: null,
        eventUInternationalOccurrencesPerYear: null,
        summitLocalPreviousEventLocation: this.localEvents,
        summitInternationalPreviousEventLocation: this.internationalEvents,
        fkcityId: null,
        localEventDateGregorian: null,
        localEventDateHijri: null,
        localVersionNumber: null,
        fkcountryId: null,
        internationalEventDateGregorian: null,
        internationalEventDateHijri: null,
        internationalVersionNumber: null,
      });
    }
    toggleRequiredValidationByFlag(
      [
        this.form.get('eventLocalOccurrencesPerYear'),
        this.form.get('eventUInternationalOccurrencesPerYear'),
      ],
      [],
      this.eventReapetedValue
    );
    // The occurrences controls were enabled/disabled silently above.
    this.revalidatePreviousEventsCount();
  }

  // Rows added in each tab must equal the occurrences entered for it: shown inside the tab.
  private setupPreviousEventsCountValidation() {
    const pairs: [string, string, ValidatorFn][] = [
      ['summitLocalPreviousEventLocation', 'eventLocalOccurrencesPerYear', LOCAL_EVENTS_MATCH_COUNT],
      [
        'summitInternationalPreviousEventLocation',
        'eventUInternationalOccurrencesPerYear',
        INTERNATIONAL_EVENTS_MATCH_COUNT,
      ],
    ];
    for (const [listName, countName, validator] of pairs) {
      const list = this.form.get(listName);
      const count = this.form.get(countName);
      if (!list || !count) continue;
      if (!list.hasValidator(validator)) list.addValidators(validator);
      list.updateValueAndValidity({ emitEvent: false });
      count.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        list.updateValueAndValidity({ emitEvent: false });
        this.cd.markForCheck();
      });
    }
  }

  private revalidatePreviousEventsCount() {
    this.form.get('summitLocalPreviousEventLocation')?.updateValueAndValidity({ emitEvent: false });
    this.form
      .get('summitInternationalPreviousEventLocation')
      ?.updateValueAndValidity({ emitEvent: false });
  }

  hasPreviousEventsCountError(listName: string): boolean {
    const list = this.form.get(listName);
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
  private setupEntryValidation(entryKeys: string[], listKey: string, countKey: string) {
    const validator = requiredWhileListIncompleteValidator(listKey, countKey);
    entryKeys.forEach((key) => {
      this.form.get(key)?.setValidators(validator);
      this.form.get(key)?.updateValueAndValidity();
    });
    const listCtrl = this.form.get(listKey);
    const countCtrl = this.form.get(countKey);
    if (!listCtrl || !countCtrl) return;
    merge(listCtrl.valueChanges, countCtrl.valueChanges)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => entryKeys.forEach((key) => this.form.get(key)?.updateValueAndValidity()));
  }

  private entryFieldsFilled(entryKeys: string[]): boolean {
    const controls = entryKeys.map((key) => this.form.get(key));
    controls.forEach((ctrl) => ctrl?.markAsTouched());
    return controls.every((ctrl) => !isBlankValue(ctrl?.value));
  }

  canAddLocalEvent(): boolean {
    const maxAllowed = this.form.get('eventLocalOccurrencesPerYear')?.value || 0;
    if (!this.checkMaxLimitToInsertInArray(this.localEvents, maxAllowed, 'VALIDATION.CITIES_COUNT_NOT_MATCH_EVENT_REPEAT')) {
      return false;
    }
    return this.entryFieldsFilled(LOCAL_ENTRY_KEYS);
  }
  canAddInternationalEvent(): boolean {
    const maxAllowed = this.form.get('eventUInternationalOccurrencesPerYear')?.value || 0;
    if (!this.checkMaxLimitToInsertInArray(this.internationalEvents, maxAllowed, 'VALIDATION.COUNTRIES_COUNT_NOT_MATCH_EVENT_REPEAT')) {
      return false;
    }
    return this.entryFieldsFilled(INTERNATIONAL_ENTRY_KEYS);
  }
  addLocalEvent() {
    if (!this.canAddLocalEvent()) {
      return;
    }
    const newItem = {
      fkcityId: this.form.get('fkcityId')?.value,
      localEventDateGregorian: formatDateToISO(this.form.get('localEventDateGregorian')?.value),
      localEventDateHijri: this.form.get('localEventDateHijri')?.value,
      localVersionNumber: String(this.form.get('localVersionNumber')?.value).trim(),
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
    const internationalHasErrors = INTERNATIONAL_ENTRY_KEYS.some((key) => {
      const ctrl = this.form.get(key);
      return !!ctrl?.touched && !!ctrl.invalid;
    });
    const localHasErrors = LOCAL_ENTRY_KEYS.some((key) => {
      const ctrl = this.form.get(key);
      return !!ctrl?.touched && !!ctrl.invalid;
    });
    if (this.hasPreviousEventsCountError('summitLocalPreviousEventLocation')) {
      this.tabValue = '0';
    } else if (
      this.hasPreviousEventsCountError('summitInternationalPreviousEventLocation') ||
      (internationalCount > 0 && internationalHasErrors && !localHasErrors)
    ) {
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
      internationalEventDateGregorian: formatDateToISO(
        this.form.get('internationalEventDateGregorian')?.value
      ),
      internationalEventDateHijri: this.form.get('internationalEventDateHijri')?.value,
      internationalVersionNumber: String(this.form.get('internationalVersionNumber')?.value).trim(),
    };

    this.internationalEvents.push(newItem);
    this.form.patchValue({
      summitInternationalPreviousEventLocation: this.internationalEvents,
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
      summitLocalPreviousEventLocation: this.localEvents,
    });
  }

  deleteInternationalEvent(index: number) {
    if (index < 0 || index >= this.internationalEvents.length) {
      return;
    }

    this.internationalEvents.splice(index, 1);

    this.form.patchValue({
      summitInternationalPreviousEventLocation: this.internationalEvents,
    });

    this.form.updateValueAndValidity();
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

      const internationalOccurrences = this.form.get(
        'eventUInternationalOccurrencesPerYear'
      )?.value;
      if (internationalOccurrences === null || internationalOccurrences === undefined) {
        this.dialog.open(GenericModalAlertComponent, {
          width: '400px',
          data: { title: 'خطأ', message: 'من فضلك أدخل عدد تكرار إقامة الفعالية دولياً' },
        });
        return false;
      }

      // Rows vs occurrences per tab: inline errors inside each tab, not a popup.
      // Re-checked here in case the form was validated before the step wired its listeners.
      this.revalidatePreviousEventsCount();
      const local = this.form.get('summitLocalPreviousEventLocation');
      const international = this.form.get('summitInternationalPreviousEventLocation');
      const localInvalid = !!local?.errors?.['previousEventsCountMismatch'];
      const internationalInvalid = !!international?.errors?.['previousEventsCountMismatch'];
      if (localInvalid || internationalInvalid) {
        local?.markAsTouched();
        international?.markAsTouched();
        this.tabValue = localInvalid ? '0' : '1';
        this.cd.markForCheck();
        return false;
      }
    }

    return true;
  }

  //#endregion
}
