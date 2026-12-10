import { LanguageService } from '@core/services/shared/language.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  ConfigStepperComponent,
  FormWizardStepComponent,
  StepperApi,
} from '@shared/components/stepper';
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ToastService } from '@core/services/shared/toast.service';
import { FileUploadModel } from '@shared/models/shared/file-upload.model';
import { FileUploadConfig } from '@core/constants/file-upload.url';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { ActivatedRoute } from '@angular/router';
import { RegionService } from '@core/services/lookups/region.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { RegionCitySelectorComponent } from '@shared/region-city-selector/region-city-selector.component';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { forkJoin, Subscription } from 'rxjs';
import { toggleRequiredValidationByFlag } from '@core/utils/general-helper';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { FileUploadComponent } from '@shared/file-upload';
import { ProgressBar } from 'primeng/progressbar';
import { CommonModule } from '@angular/common';
import { EventVenueAreaValidator } from '@shared/validators';
import { maxSiblingValue } from '@shared/validators/custom-validators';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { TableEmptyStateComponent } from '@shared/empty-state/table-empty-state/table-empty-state.component';

/**
 * Permanent venues require at least one added hall. Once the list has entries,
 * its length must match the allocated hall count when that count is provided.
 */
const HALLS_MATCH_REGIONS: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const regions = control.parent?.get('numberRegions');
  if (
    !control.parent?.get('fkLocationCategoryId')?.value ||
    control.parent?.get('isLocationCategoryPermenant')?.value !== true
  ) {
    return null;
  }
  if (!Array.isArray(control.value) || control.value.length === 0) return { required: true };
  if (!regions || regions.disabled) return null;
  const raw = regions.value;
  if (raw === null || raw === undefined || raw === '') return null;
  const expected = Number(raw);
  if (!Number.isFinite(expected)) return null;
  const actual = control.value.length;
  return actual === expected ? null : { hallsCountMismatch: { expected, actual } };
};

/**
 * Wizards (one per open request page) whose submit check has already sent the user back with errors.
 * The step component is recreated each time the step is shown, so this cannot live on the instance:
 * the submit may happen while another step is displayed (e.g. an earlier step is the first invalid
 * one), and the user may leave this step and come back.
 */
const wizardsWithSubmitAttempt = new WeakSet<ConfigStepperComponent>();
const watchedWizards = new WeakSet<ConfigStepperComponent>();

function isSubmitAttempt(event: { from: string; reason: string }): boolean {
  return event.from === 'order-summary' && (event.reason === 'validation' || event.reason === 'hook');
}

interface type {
  name: string;
  value: 'دائم' | 'مؤقت';
}

interface capabilitiesHeadquarters {
  id: number;
  name: string;
  nameAr: string;
  fkCityId: string;
  totalArea: number;
}
interface halls {
  id: number;
  capacity: number;
  fKHallId: number;
  totalArea: number;
  fKInformativeId: number;
}
enum OptionsTarget {
  CapabilitiesHeadquarters = 'capabilitiesHeadquarters',
  Halls = 'halls',
  Cities = 'cityData',
}
interface Attendence {
  localAttendeesNumber: number;
  internationalAttendeesNumber: number;
}

@Component({
  selector: 'app-placement',
  imports: [
    Select,
    InputNumber,
    InputText,
    TableModule,
    FormsModule,
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    GenericSelectComponent,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    RegionCitySelectorComponent,
    FileUploadComponent,
    CommonModule,
    TableEmptyStateComponent,
  ],
  templateUrl: './summit-placement-step.component.html',
  styleUrl: './summit-placement-step.scss',
  host: { '[class.show-venue-errors]': 'showVenueErrors()' },
})
export class SummitPlacementComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  attendance: any[] = [];
  types: type[] | undefined;
  selectedType: type | undefined;
  OptionsTarget = OptionsTarget;
  capabilitiesHeadquarters: capabilitiesHeadquarters[] = [];
  capabilitiesHeadquartersOptions: any[] = [];
  halls: halls[] = [];
  readonly hallPicker = new FormControl<number | null>(null);
  selectedCapability: capabilitiesHeadquarters | undefined;
  selectedLocationArea: number = 0; // Store the selected location's total area
  model: Informative = new Informative();
  targetGroupOptions: any[] = [];
  cityData: any[] = [];
  groupedTypes: any[] = [];
  parentForm = input<FormGroup | null>(null);
  isPlaceChanged = input<boolean>(false);
  permenantPlace: any[] = [];
  temporaryPlace: any[] = [];
  isPermenant: boolean | null = null;
  hasSelectedType: boolean = false;
  hallsListTable: halls[] = [];
  sub!: Subscription;
  // Attendence number of local and international in attendece
  internationalAttendeesNumber: number = 0;
  localAttendeesNumber: number = 0;
  sumTotalAttendees: number = 0;
  totalCapacityofHalls: number = 0;

  private langSub!: Subscription;

  //#region injection
  translate = inject(TranslateService);
  languageService = inject(LanguageService);
  toastr = inject(ToastService);
  globalFileUploadService = inject(GlobalFileUploadService);
  fb = inject(FormBuilder);
  activatedRoute = inject(ActivatedRoute);
  lookupService = inject(RegionService);
  EnumValueService = inject(EnumValueService);
  getLocalizedValue = this.languageService.getLocalizedValueArAndEn;
  informativeService = inject(InformativeService);
  dialog = inject(MatDialog);
  private localStorageService = inject(LocalStorageService);
  private readonly wizard = inject(ConfigStepperComponent, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  protected readonly showVenueErrors = signal(!this.wizard);

  //#endregion
  // Option A: computed boolean (no extra state)
  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }
  ngOnInit() {
    if (!this.form) return;
    this.watchSubmitAttempts();
    this.setAlwaysRequiredControls();
    this.targetGroupOptions = this.activatedRoute.snapshot.data['list']?.region;
    this.loadLocationCategories();

    this.form.get('fkLocationId')?.valueChanges.subscribe((value) => {
      const eventVenueControl = this.form.get('eventVenueSpace');
      if (!eventVenueControl) return;
      if (value == null) {
        eventVenueControl.setValue(null);
      } else {
        eventVenueControl.setValue(this.selectedCapability?.totalArea || null);
      }
    });
    // load Halls List Table
    if (this.form.get('halls')?.value) {
      if (this.form.get('halls')?.value?.length > 0) {
        this.hallsListTable = this.form.get('halls')?.value;
      }
    }
    if (this.hallsListTable.length === 0) {
      this.form.get('halls')?.setValue(null, { emitEvent: false });
    }
    this.getAttendenceNumber();
    this.groupType();
    this.langSub = this.translate.onLangChange.subscribe(() => {
      this.groupType();
    });
    this.setupRentedAreaValidation();
    this.setupHallsCountValidation();
    this.loadProgressBarNumbers();
    this.loadCapabilitiesHeadquarters(false);
  }

  // Messages stay hidden until a submit attempt (a field touched on blur alone shows none), then
  // show for every empty required field, including after leaving this step and coming back.
  private watchSubmitAttempts() {
    const wizard = this.wizard;
    if (!wizard) return;
    if (!watchedWizards.has(wizard)) {
      // Lives as long as the wizard, so attempts made while another step is shown are recorded
      watchedWizards.add(wizard);
      wizard.navigationBlocked.subscribe((event) => {
        if (isSubmitAttempt(event)) wizardsWithSubmitAttempt.add(wizard);
      });
    }
    if (wizardsWithSubmitAttempt.has(wizard)) this.showVenueErrors.set(true);
    wizard.navigationBlocked.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (!isSubmitAttempt(event)) return;
      this.form.markAllAsTouched();
      this.showVenueErrors.set(true);
    });
  }

  get hallsErrorShown(): boolean {
    const halls = this.form.get('halls');
    return this.showVenueErrors() && !!halls?.touched && !!halls?.invalid;
  }

  get selectedHall(): halls | undefined {
    return this.halls.find((hall) => hall.id == this.hallPicker.value);
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getPropertyName() {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH ? 'nameEn' : 'nameAr';
  }
  getCurrentLang() {
    return this.languageService.getCurrentLanguage();
  }
  isCurrentLangEnglish() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  // get local attendence and international attendence number
  getAttendenceNumber() {
    this.localAttendeesNumber =
      this.stepper.valueOf<Attendence>('event-attendance')?.localAttendeesNumber || 0;
    this.internationalAttendeesNumber =
      this.stepper.valueOf<Attendence>('event-attendance')?.internationalAttendeesNumber || 0;
  }

  //#region getting data
  getCitiesByRegion = (regionId: number) => {
    return this.lookupService.getSubLookupByLookupId(regionId);
  };
  getValeuesByEnumMain = (enumMainId: number) => {
    return this.EnumValueService.getEnumValuesByFkEnumMain(enumMainId);
  };
  // both lists are needed before a saved category can be told permanent from temporary
  loadLocationCategories() {
    forkJoin({
      permenantPlace: this.getValeuesByEnumMain(MAIN_ENUM.PERMENANT),
      temporaryPlace: this.getValeuesByEnumMain(MAIN_ENUM.TEMPORARY),
    }).subscribe({
      next: ({ permenantPlace, temporaryPlace }) => {
        this.permenantPlace = permenantPlace ?? [];
        this.temporaryPlace = temporaryPlace ?? [];
        this.groupedTypes = this.groupType();
        const saved = this.form.get('fkLocationCategoryId')?.value; // //-----> fkLocationCategoryId
        if (saved) {
          this.onTypeGroupSelected({ value: saved });
        }
      },
      error: (err) => console.error(err),
    });
  }
  // group type(permanent or temporary place)
  groupType() {
    return (this.groupedTypes = [
      {
        label: this.translate.instant('INFORMATIVE.PERMANENT'),
        items: this.permenantPlace.map((x: any) => ({
          label:
            this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH ? x.name : x.nameAr,
          value: x.id,
        })),
      },
      {
        label: this.translate.instant('INFORMATIVE.TEMPORARY'),
        items: this.temporaryPlace.map((x: any) => ({
          label:
            this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH ? x.name : x.nameAr,
          value: x.id,
        })),
      },
    ]);
  }
  // Fields marked * whatever the location category is. Set here (not in the shared place model)
  // because the modification flows reuse that model with their own templates.
  private readonly alwaysRequiredControls = [
    'fkLocationCategoryId',
    'fkRegionId',
    'fkCityId',
    'workplanDocId',
  ];
  // Without these, an empty step is invalid only through fields hidden until a category is
  // chosen, so the stepper sends the user here with no visible error message.
  private setAlwaysRequiredControls() {
    this.alwaysRequiredControls.forEach((name) => {
      const control = this.form.get(name);
      if (!control || control.hasValidator(Validators.required)) return;
      control.addValidators(Validators.required);
      control.updateValueAndValidity({ emitEvent: false });
    });
  }
  // Fields that only render for a permanent location category
  private readonly permenantOnlyControls = [
    'fkLocationId',
    'numberRegions',
    'eventVenueSpace',
    'amountOfRentedSpace',
    'halls',
    'bokkEventLocationDocId',
    'generalEventPlanDocId',
  ];
  // Fields that only render for a temporary (non permanent) location category
  private readonly temporaryOnlyControls = [
    'neighborhood',
    'street',
    'locationDescription',
    'locationLink',
    'municipalLicenseDocId',
    'eventLayoutDocId',
    'siteOwnerApprovalDocId',
  ];

  // fired only from the location category dropdown (user interaction)
  onLocationCategoryChange(event: any) {
    const wasPermenant = this.isPermenant;
    this.onTypeGroupSelected(event);
    // switching between permanent and temporary swaps the visible inputs, so clear the old ones
    if (wasPermenant !== null && wasPermenant !== this.isPermenant) {
      this.resetLocationCategoryDependentFields();
    }
    this.loadCapabilitiesHeadquarters();
    this.resetHallsListTable();
  }

  private resetLocationCategoryDependentFields() {
    [...this.permenantOnlyControls, ...this.temporaryOnlyControls].forEach((name) => {
      const control = this.form.get(name);
      if (!control) return;
      control.reset(null, { emitEvent: false });
      control.markAsPristine();
      control.markAsUntouched();
    });
    this.selectedCapability = undefined;
    this.selectedLocationArea = 0;
    this.capabilitiesHeadquarters = [];
    this.capabilitiesHeadquartersOptions = [];
    this.halls = [];
    this.resetHallsListTable();
    this.loadProgressBarNumbers();
    this.form.updateValueAndValidity({ emitEvent: false });
  }
  getCapabilitiesHeadquarters = (fkCityId: number) => {
    return this.informativeService.getCapabilitiesHeadquarters(fkCityId);
  };
     loadCapabilitiesHeadquarters(resetLocation: boolean = true) {
    const fkCityId = this.form.get('fkCityId')?.value;
    const fkEventTypeId = this.form.get('fkLocationCategoryId')?.value;

    if (resetLocation) {
      this.form.get('fkLocationId')?.reset();
    }

    if (!fkCityId || !fkEventTypeId) {
      this.capabilitiesHeadquartersOptions = [];
      this.setOptionsData(OptionsTarget.CapabilitiesHeadquarters, []);
      return;
    }

    this.informativeService
      .getCapabilitiesHeadquartersByCategory(fkCityId, fkEventTypeId)
      .subscribe((res) => {
        if (
          this.form.get('fkCityId')?.value !== fkCityId ||
          this.form.get('fkLocationCategoryId')?.value !== fkEventTypeId
        ) {
          return;
        }

        this.capabilitiesHeadquartersOptions = res ?? [];
        console.log('capabilitiesHeadquartersOptions', this.capabilitiesHeadquartersOptions);
        this.setOptionsData(
          OptionsTarget.CapabilitiesHeadquarters,
          this.capabilitiesHeadquartersOptions
        );
      });
  }
   resetHallsListTable() {
    this.hallsListTable = [];
    this.form.get('halls')?.reset(null, { emitEvent: false });
    this.hallPicker.reset();
  }
  onCapabilitiesHeadquartersSelected(event: any) {
    const selectedId = event;
    this.selectedCapability = this.capabilitiesHeadquarters.find((m) => m.id == selectedId);
    if (!this.form.get('fkLocationId')) {
    } else {
      this.form.get('eventVenueSpace')?.setValue(this.selectedCapability?.totalArea);
    }
  }
  getHalls = (LocationId: number) => {
    return this.informativeService.getHalls(LocationId);
  };
  addHallsToTable() {
    const selectedHall = this.selectedHall;
    if (selectedHall) {
      const exists = this.hallsListTable.some((h) => h.id === selectedHall.id);
      if (!exists) {
        // here we should pass informative id dont forget ---->
        const newHall = { ...selectedHall, fKHallId: selectedHall.id };
        this.hallsListTable.push(newHall as halls);
        this.getControl('halls').setValue(this.hallsListTable);
        this.loadProgressBarNumbers();
        this.hallPicker.reset();
      } else {
        this.openAlertModal('WORKSHOP.EVENT_VENUE.HALL_ALREADY_ADDED');
      }
    }
  }
  handleHallOptions(options: any[]) {
    this.halls = options;
  }

  deleteHallsFromTable(hall: any) {
    this.hallsListTable = this.hallsListTable.filter((h) => h.id !== hall.id);
    this.getControl('halls').setValue(this.hallsListTable);
    this.hallPicker.reset();
  }
  get remainingCapacity(): number {
    return Math.max(0, this.sumTotalAttendees - this.totalCapacityofHalls);
  }
  get coveragePercentage(): number {
    if (this.sumTotalAttendees === 0) return 0;
    return Math.min(100, (this.totalCapacityofHalls / this.sumTotalAttendees) * 100);
  }
  loadProgressBarNumbers() {
    const sumOfLocalAndInternationalAttendees =
      this.localAttendeesNumber + this.internationalAttendeesNumber;
    const sumOfTotalAreaOfHallsListTable = this.hallsListTable?.reduce(
      (acc, cur) => acc + (cur?.capacity || 0),
      0
    );
    this.totalCapacityofHalls = sumOfTotalAreaOfHallsListTable ?? 0;
    this.sumTotalAttendees = sumOfLocalAndInternationalAttendees ?? 0;
  }
  setOptionsData(target: string, options: any[]) {
    (this as any)[target] = options;
  }
  onTypeChange(event: any) {
    this.selectedType = event.value;
  }
  onTypeGroupSelected(event: any) {
    const selectedValue = event.value;
    this.form.get('fkLocationCategoryId')?.patchValue(selectedValue); //-----> fkLocationCategoryId
    const isInPermanent = this.permenantPlace.some((p) => p.id == selectedValue);
    this.hasSelectedType = true;
    this.isPermenant = isInPermanent;
    this.form.get('isLocationCategoryPermenant')?.patchValue(isInPermanent);

    toggleRequiredValidationByFlag(
      [
        this.form.get('fkLocationId'),
        this.form.get('amountOfRentedSpace'),
        this.form.get('numberRegions'),
        this.form.get('bokkEventLocationDocId'),
        this.form.get('generalEventPlanDocId'),
      ],
      [
        this.form.get('neighborhood'),
        this.form.get('street'),
        this.form.get('locationDescription'),
        this.form.get('locationLink'),
        this.form.get('municipalLicenseDocId'),
        this.form.get('eventLayoutDocId'),
      ],
      this.isPermenant!
    );
    // numberRegions is enabled/disabled silently here, so re-run the halls count check
    this.form.get('halls')?.updateValueAndValidity({ emitEvent: false });
  }

  //#endregion
  //#region handle before next (modals firing)
  openAlertModal(messageKey: string): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: messageKey,
      },
    });
  }
  passLocationAndCityToSummary() {
    if (this.isPermenant) {
      const passedLocation =
        this.capabilitiesHeadquarters.find((m) => m.id == this.form.get('fkLocationId')?.value) ??
        null;
      if (passedLocation) {
        this.localStorageService.set(LOCALSTORAGE_ENUM.LOCATION, passedLocation);
      }
    } else {
      this.localStorageService.set(LOCALSTORAGE_ENUM.LOCATION, null);
    }
    const passCity = this.cityData.find((m) => m.id == this.form.get('fkCityId')?.value) ?? null;
    if (passCity) {
      this.localStorageService.set(LOCALSTORAGE_ENUM.CITY, passCity);
    }
  }
  async beforeNext(): Promise<boolean> {
    // Halls count vs numberRegions is a `halls` form error (HALLS_MATCH_REGIONS), shown under the
    // hall dropdown when the submit check sends the user back here, so no popup for it.
    if (this.hallsListTable.length !== 0) {
      const sumOfLocalAndInternationalAttendees =
        this.localAttendeesNumber + this.internationalAttendeesNumber;
      const sumOfTotalAreaOfHallsListTable = this.hallsListTable?.reduce(
        (acc, cur) => acc + (cur?.capacity || 0),
        0
      );

      if (sumOfLocalAndInternationalAttendees > sumOfTotalAreaOfHallsListTable) {
        this.openAlertModal('INFORMATIVE.HALL_CAPACITY_LESS_THAN_ATTENDEES');
        return false;
      }
    }
    this.passLocationAndCityToSummary();

    return true;
  }
  //#endregion

  // this fn handle validation of rented area
  private setupRentedAreaValidation() {
    const rented = this.form.get('amountOfRentedSpace');
    const total = this.form.get('eventVenueSpace');
    if (!rented || !total) return;
    rented.addValidators([maxSiblingValue('eventVenueSpace')]);
    rented.updateValueAndValidity({ emitEvent: false });
    total.valueChanges.subscribe(() => {
      rented.updateValueAndValidity({ emitEvent: false });
    });
  }

  // Number of added halls must equal "number of halls allocated for the event"
  private setupHallsCountValidation() {
    const halls = this.form.get('halls');
    const regions = this.form.get('numberRegions');
    if (!halls || !regions) return;
    if (!halls.hasValidator(HALLS_MATCH_REGIONS)) halls.addValidators(HALLS_MATCH_REGIONS);
    halls.updateValueAndValidity({ emitEvent: false });
    regions.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => halls.updateValueAndValidity({ emitEvent: false }));
  }

  //#endregion

  ngOnDestroy() {
    this.langSub?.unsubscribe();
  }
}
