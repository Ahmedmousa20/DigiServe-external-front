import { LanguageService } from '@core/services/shared/language.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import {
  ChangeDetectorRef,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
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
import { Subscription } from 'rxjs';
import { toggleRequiredValidationByFlag } from '@core/utils/general-helper';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { FileUploadComponent } from '@shared/file-upload';
import { ProgressBar } from 'primeng/progressbar';
import { CommonModule } from '@angular/common';
import { EventVenueAreaValidator, bindHallsTableValidator } from '@shared/validators';
import { maxSiblingValue } from '@shared/validators/custom-validators';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { TableEmptyStateComponent } from '@shared/empty-state/table-empty-state/table-empty-state.component';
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
  selector: 'app-meeting-placement-step',
  standalone: true,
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
  templateUrl: './meeting-placement-step.component.html',
  styleUrl: './meeting-placement-step.scss',
})
export class MeetingPlacementStepComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;
  attendance: any[] = [];
  types: type[] | undefined;
  selectedType: type | undefined;
  OptionsTarget = OptionsTarget;
  capabilitiesHeadquarters: capabilitiesHeadquarters[] = [];
  capabilitiesHeadquartersOptions: any[] = [];
  halls: halls[] = [];
  selectedHall: halls | undefined;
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
  numberOfHalls: number = 0;
  sub!: Subscription;
  // Attendence number of local and international in attendece
  internationalAttendeesNumber: number = 0;
  localAttendeesNumber: number = 0;
  sumTotalAttendees: number = 0;
  totalCapacityofHalls: number = 0;

  private langSub!: Subscription;
  private formSubs = new Subscription();
  private unbindHallsTableValidator?: () => void;
  /** The hall dropdown: only picks the hall to add, so it never touches (or shows errors of) hallIds. */
  hallPicker = new FormControl<number | null>(null);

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
  cd = inject(ChangeDetectorRef);
  dialog = inject(MatDialog);
  private localStorageService = inject(LocalStorageService);

  //#endregion
  // Option A: computed boolean (no extra state)
  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }
  ngOnInit() {
    if (!this.form) return;
    this.targetGroupOptions = this.activatedRoute.snapshot.data['list']?.region;
    this.loadEnumValues('permenantPlace', MAIN_ENUM.PERMENANT);
    // this.loadEnumValues('temporaryPlace', MAIN_ENUM.TEMPORARY);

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
    if (this.form.get('hallIds')?.value) {
      if (this.form.get('hallIds')?.value?.length > 0) {
        this.hallsListTable = this.form.get('hallIds')?.value;
      }
    }
    if (this.hallsListTable.length === 0) {
      // setValue, not reset: keep the touched state the submit check left, so its message stays visible
      // setValue, not reset: a failed submit marks the form as touched and then opens this step, and
      // reset() would mark hallIds untouched again, hiding the "add at least one hall" message
      this.form.get('hallIds')?.setValue(null, { emitEvent: false });
      this.selectedHall = undefined;
    }
    this.getAttendenceNumber();
    this.groupType();
    this.langSub = this.translate.onLangChange.subscribe(() => {
      this.groupType();
    });
    this.setupRentedAreaValidation();
    this.unbindHallsTableValidator = bindHallsTableValidator(this.form, 'hallIds');
    this.loadProgressBarNumbers();
    this.subscribeOfCityToLoadCapabilitiesAndHalls();
    this.loadCapabilitiesHeadquarters(false);
  }
  /**
   * hallIds is written with emitEvent: false; re-run its check with events so the message under the
   * halls table (app-validation-messages listens to statusChanges) updates.
   */
  private refreshHallsValidity() {
    this.form.get('hallIds')?.updateValueAndValidity();
  }
  subscribeOfCityToLoadCapabilitiesAndHalls() {
    this.form.get('fkCityId')?.valueChanges.subscribe(() => {
      this.clearHalls();
    });
  }
  clearHalls() {
    this.hallsListTable = [];
    this.form.get('hallIds')?.setValue(null, { emitEvent: false });
    this.selectedHall = undefined;
    this.hallPicker.reset();
    this.loadProgressBarNumbers();
    this.refreshHallsValidity();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  getPropertyName() {
    return this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH ? 'nameEn' : 'nameAr';
  }
    getPropertyNameDynamic(optionEn: string, optionAr: string) {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? optionEn
      : optionAr;
  }

  getCurrentLang() {
    return this.languageService.getCurrentLanguage();
  }
  // get local attendence and international attendence number
  getAttendenceNumber() {
    this.localAttendeesNumber =
      this.stepper.valueOf<Attendence>('event-details')?.localAttendeesNumber || 0;
    this.internationalAttendeesNumber =
      this.stepper.valueOf<Attendence>('event-details')?.internationalAttendeesNumber || 0;
  }

  //#region getting data
  getCitiesByRegion = (regionId: number) => {
    return this.lookupService.getSubLookupByLookupId(regionId);
  };
  getValeuesByEnumMain = (enumMainId: number) => {
    return this.EnumValueService.getEnumValuesByFkEnumMain(enumMainId);
  };
  loadEnumValues(target: 'permenantPlace' | 'temporaryPlace', id: any) {
    this.getValeuesByEnumMain(id).subscribe({
      next: (values) => {
        if (target === 'permenantPlace') {
          this.permenantPlace = values;
          this.groupedTypes = this.groupType();
          const saved = this.form.get('fkLocationCategoryId')?.value; // //-----> fkLocationCategoryId
          if (saved) {
            this.onTypeGroupSelected({ value: saved });
          }
        }
        if (target == 'temporaryPlace') {
          this.temporaryPlace = values;
          this.groupedTypes = this.groupType();
          const saved = this.form.get('fkLocationCategoryId')?.value; // //-----> fkLocationCategoryId
          if (saved) {
            this.onTypeGroupSelected({ value: saved });
          }
        }
      },
      error: (err) => console.error(err),
    });
  }
  // group type(permanent or temporary place)
  groupType() {
    return (this.groupedTypes = [
      {
        items: this.permenantPlace.map((x: any) => ({
          label:
            this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH ? x.name : x.nameAr,
          value: x.id,
        })),
      },
      // {
      //   label: this.translate.instant('INFORMATIVE.TEMPORARY'),
      //   items: this.temporaryPlace.map((x: any) => ({
      //     label:
      //       this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH ? x.name : x.nameAr,
      //     value: x.id,
      //   })),
      // },
    ]);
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
    this.form.get('hallIds')?.reset(null, { emitEvent: false });
    this.selectedHall = undefined;
    this.hallPicker.reset();
    this.loadProgressBarNumbers();
    this.refreshHallsValidity();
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
  onHallSelected(event: any) {
    const selectedId = event;
    this.selectedHall = this.halls.find((m) => m.id == selectedId);
  }
  addHallsToTable() {
    if (this.selectedHall) {
      const exists = this.hallsListTable.some((h) => h.id === this.selectedHall?.id);
      if (!exists) {
        // here we should pass informative id dont forget ---->
        const newHall = { ...this.selectedHall, fKHallId: this.selectedHall.id };
        this.hallsListTable.push(newHall as halls);
        this.form.get('hallIds')?.setValue(this.hallsListTable, { emitEvent: false });
        this.loadProgressBarNumbers();
        this.refreshHallsValidity();
        this.selectedHall = undefined;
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
    this.form.get('hallIds')?.setValue(this.hallsListTable, { emitEvent: false });
    this.selectedHall = undefined;
    this.hallPicker.reset();
    this.loadProgressBarNumbers();
    this.refreshHallsValidity();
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
    // An empty halls table and a halls count ≠ numberRegions are hallIds errors (hallsTableValidator),
    // shown under the halls table once the submit check marks the form touched.
    this.passLocationAndCityToSummary();

    return true;
  }
  //#endregion

  //#region  File Upload

  // this fn handle
  private setupRentedAreaValidation() {
    const rented = this.form.get('amountOfRentedArea');
    const total = this.form.get('eventVenueSpace');
    if (!rented || !total) return;
    rented.addValidators([maxSiblingValue('eventVenueSpace')]);
    rented.updateValueAndValidity({ emitEvent: false });
    total.valueChanges.subscribe(() => {
      rented.updateValueAndValidity({ emitEvent: false });
    });
    // A number has no spaces: drop them as they are typed, so spaces alone leave the field empty
    this.formSubs.add(
      rented.valueChanges.subscribe((value) => {
        if (typeof value === 'string' && /\s/.test(value)) {
          rented.setValue(value.replace(/\s+/g, ''));
        }
      })
    );
  }
  //#endregion

  ngOnDestroy() {
    // beforeNext() does not run when leaving this step while resuming a draft
    // (validation is deferred to submit), so hand the location/city over here too.
    this.passLocationAndCityToSummary();
    this.unbindHallsTableValidator?.();
    this.langSub?.unsubscribe();
    this.formSubs.unsubscribe();
  }
}
