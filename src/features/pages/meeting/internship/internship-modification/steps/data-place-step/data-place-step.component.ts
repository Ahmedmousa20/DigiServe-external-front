import { Component, inject, OnInit, OnDestroy, ViewChild, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccordionModule } from 'primeng/accordion';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ToastService } from '@core/services/shared/toast.service';
import { isMeetingScheduleChanged } from '@shared/utils/meeting-modification-changes.util';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { InternshipDetails } from '@shared/models/features/internship/internship-details';
import { InternshipModificationDetails } from '@shared/models/features/internship/Modification/internshipModification-details';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { DateTimeDateComponent } from './subComponents/date-time-date/date-time-date.component';
import {
  CapabilityHeadquarter,
  Hall,
  PlaceDataComponent,
  TypeGroup,
} from './subComponents/place-data/place-data.component';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { InternshipModificationService } from '@core/services/internship/Modification/internship-modification.service';
import { InternshipService } from '@core/services/internship/internship.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

interface LocationTypeOption {
  id: number;
  name: string;
  isPermanent?: boolean;
}

@Component({
  selector: 'app-data-place-step',
  templateUrl: './data-place-step.component.html',
  styleUrls: ['./data-place-step.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    AccordionModule,
    ReactiveFormsModule,
    TranslateModule,
    DateTimeDateComponent,
    PlaceDataComponent,
  ],
})
export class DataPlaceStepComponent implements OnInit, OnDestroy, FormWizardStepComponent, AfterViewInit {
  //#region injections
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);
  private languageService = inject(LanguageService);
  //#endregion

  //#region stepper contract / state
  form!: FormGroup;
  stepper!: StepperApi;
  @ViewChild(DateTimeDateComponent) dateCmp!: DateTimeDateComponent;
  @ViewChild(PlaceDataComponent) placeCmp!: PlaceDataComponent;
  internshipDetails!: InternshipDetails;
  InternshipModificationDetails!: InternshipModificationDetails;
  SystemSettings!: SystemSettings;
  isPermanent = false;
  selectedType: LocationTypeOption | null = null;
  allowedDaysBeforeModification = 0;
  private internshipModificationService = inject(InternshipModificationService);
  private internshipService = inject(InternshipService);
  private destroy$ = new Subject<void>();
  private initialPatchDone = false;
  isUpdate = false;
  isCreate = false;
  isDraft = false;

  regions: LookupTypeModel[] = [];
  cities: LookupTypeModel[] = [];
  capabilitiesHeadquarters: CapabilityHeadquarter[] = [];
  permenantPlace: any[] = [];
  temporaryPlace: any[] = [];
  groupedTypes: TypeGroup[] = [];
  halls: Hall[] = [];
  parentId: number | null = null;
  //#endregion

  financialAmount: number = SERVICE_FEES_ENUM.TRAINING_COURSE;

  //#region getters
  get itemsArray(): FormArray {
    return this.form.get('items') as FormArray;
  }

  get placeForm(): FormGroup {
    return this.itemsArray.at(0) as FormGroup;
  }

  get dateForm(): FormGroup {
    return this.itemsArray.at(1) as FormGroup;
  }

  get generalDataForm(): FormGroup {
    return this.itemsArray.at(2) as FormGroup;
  }
  //#endregion

  //#region lifecycle
  ngOnInit(): void {
    this.initRouteFlags();
    this.initRouteData();
  }

  ngAfterViewInit(): void {
    console.log('[DataPlaceStep] AfterViewInit', {
      dateCmpExists: !!this.dateCmp,
      placeCmpExists: !!this.placeCmp,
      isUpdate: this.isUpdate,
      isDraft: this.isDraft
    });

    // Set up subscriptions
    this.initSubscriptions();

    // Perform initial patch for update/draft mode
    if ((this.isUpdate || this.isDraft) && !this.initialPatchDone) {
      // Use setTimeout to ensure Angular has fully rendered
      setTimeout(() => {
        this.performInitialPatch();
        this.initialPatchDone = true;
      }, 200);
    }
  }

  private performInitialPatch(): void {
    const modDetails = this.InternshipModificationDetails;

    console.log('[DataPlaceStep] performInitialPatch', {
      hasModDetails: !!modDetails,
      hasInternshipDetails: !!this.internshipDetails,
      dateCmpExists: !!this.dateCmp,
      placeCmpExists: !!this.placeCmp
    });

    if (!modDetails) {
      console.warn('[DataPlaceStep] No modification details - skipping patch');
      return;
    }

    // Determine change flags
    let isPlaceChanged: boolean;
    let isDateChanged: boolean;

    if (this.isDraft) {
      isPlaceChanged = modDetails.meetingRequestModificationGeneralDataModel?.isPlaceChanged ?? false;
      isDateChanged = modDetails.meetingRequestModificationGeneralDataModel?.isDateChanged ?? false;
    } else {
      isPlaceChanged = modDetails.isPlaceChanged ?? false;
      isDateChanged = modDetails.isDateChanged ?? false;
    }

    console.log('[DataPlaceStep] Change flags:', { isPlaceChanged, isDateChanged });

    // Reset patch states first to allow patching
    if (this.dateCmp) {
      this.dateCmp.resetPatchState();
    }
    if (this.placeCmp) {
      this.placeCmp.resetPatchState();
    }

    // Set checkbox values WITHOUT triggering subscriptions
    this.form.get('modifyLocation')?.setValue(isPlaceChanged, { emitEvent: false });
    this.form.get('isDateChanged')?.setValue(isDateChanged, { emitEvent: false });
    this.form.get('isPlaceChanged')?.setValue(isPlaceChanged, { emitEvent: false });

    this.generalDataForm.get('isDateChanged')?.setValue(isDateChanged, { emitEvent: false });
    this.generalDataForm.get('isPlaceChanged')?.setValue(isPlaceChanged, { emitEvent: false });

    // Force change detection so [hidden] is applied correctly
    this.cd.detectChanges();

    // Patch the data
    setTimeout(() => {
      // Patch date section
      if (isDateChanged) {
        console.log('[DataPlaceStep] Patching date data (date was changed)');
        this.patchDateData(modDetails);
      } else if (this.internshipDetails) {
        console.log('[DataPlaceStep] Date not changed, showing base internship data');
        // Don't patch the form, just for display
      }

      // Patch place section
      if (isPlaceChanged) {
        console.log('[DataPlaceStep] Patching place data (place was changed)');
        this.patchPlaceData(modDetails);
      } else if (this.internshipDetails) {
        console.log('[DataPlaceStep] Place not changed, showing base internship data');
        // Don't patch the form, just for display
      }

      this.cd.detectChanges();
    }, 300);
  }

  private patchDateData(source: any): void {
    if (!this.dateCmp) {
      console.warn('[DataPlaceStep] patchDateData: dateCmp not available');
      return;
    }

    let src: any;

    if (this.isDraft) {
      const generalDataModel = source.meetingRequestModificationGeneralDataModel;
      if (generalDataModel?.isDateChanged) {
        src = source.meetingRequestModificationDateModel || source.MeetingRequestModificationDateModel || source;
        console.log('[DataPlaceStep] Using draft date model for patching');
      } else {
        src = this.internshipDetails || source;
      }
    } else if (this.isUpdate && source.isDateChanged) {
      src = source;
      console.log('[DataPlaceStep] Using modification details for date patching');
    } else {
      src = this.internshipDetails || source;
    }

    if (src) {
      console.log('[DataPlaceStep] Patching date component with:', {
        issueDateGregorian: src.issueDateGregorian,
        dueDateGregorian: src.dueDateGregorian
      });
      this.dateCmp.applyValidators(true);
      this.dateCmp.patchFromSource(src);
    }
  }

  private patchPlaceData(source: any): void {
    if (!this.placeCmp) {
      console.warn('[DataPlaceStep] patchPlaceData: placeCmp not available');
      return;
    }

    let payload: any;

    if (this.isDraft) {
      const generalDataModel = source.meetingRequestModificationGeneralDataModel;
      if (generalDataModel?.isPlaceChanged) {
        payload = source.meetingRequestModificationPlaceModel || source.MeetingRequestModificationPlaceModel || source;
        if (payload) payload.isPlaceChanged = true;
        console.log('[DataPlaceStep] Using draft place model for patching');
      } else {
        payload = this.internshipDetails || source;
      }
    } else if (this.isUpdate && source.isPlaceChanged) {
      payload = source;
      console.log('[DataPlaceStep] Using modification details for place patching');
    } else {
      payload = this.internshipDetails || source;
    }

    if (payload) {
      console.log('[DataPlaceStep] Patching place component with:', {
        fkRegionId: payload.fkRegionId,
        fkCityId: payload.fkCityId,
        fkLocationId: payload.fkLocationId
      });
      this.placeCmp.applyValidators(true);
      this.placeCmp.patchFromSource(payload);
    }
  }

  private buildTypeGroups(): TypeGroup[] {
    const langIsEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;

    return [
      {
        label: 'الدائم',
        items: (this.permenantPlace || []).map((x: any) => ({
          label: langIsEn ? x.name : x.nameAr,
          value: x.id,
        })),
      },
    ];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  //#endregion

  //#region init helpers
  getBaseInternshipDetails() {
    const baseId = this.InternshipModificationDetails?.meetingRequestModificationGeneralDataModel?.fkParentId
      ?? this.InternshipModificationDetails?.fkParentId
      ?? this.InternshipModificationDetails?.fkInternshipId;

    if (!baseId) {
      console.warn('[DataPlaceStep] No baseId found for loading base internship');
      return;
    }

    console.log('[DataPlaceStep] Loading base internship with ID:', baseId);

    const m = new InternshipDetails();
    const req = this.internshipModificationService
      .getPagedBuilder<InternshipDetails>()
      .selectAll(m)
      .filter('id', '=', baseId.toString())
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
      .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .include('Halls', ['fkHallId'])
      .build();

    this.internshipModificationService.executePaged(req).subscribe({
      next: (res: any) => {
        const paged = res.data ?? res;
        if (paged.items?.length > 0) {
          this.internshipDetails = paged.items[0];
          console.log('[DataPlaceStep] Loaded base internship:', this.internshipDetails);
          this.cd.detectChanges();
          this.generalDataForm.patchValue({
            fKParentId: this.internshipDetails.id
          }, { emitEvent: false });

          // Re-run initial patch now that we have base internship
          if ((this.isUpdate || this.isDraft)) {
            this.initialPatchDone = false;
            this.performInitialPatch();
            this.initialPatchDone = true;
          }
        }
      },
      error: (err) => {
        console.error('[DataPlaceStep] Error loading base internship:', err);
      }
    });
  }

  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isDraft = path.includes('draft');
    this.isUpdate = path.includes('update') || this.isDraft;

    console.log('[DataPlaceStep] Route flags:', {
      path,
      isCreate: this.isCreate,
      isUpdate: this.isUpdate,
      isDraft: this.isDraft
    });
  }

  private initRouteData(): void {
    const snapshotData = this.route.snapshot.data;

    // ===== SystemSettings =====
    const systemSettingsList = snapshotData['systemSettings']?.list as SystemSettings[] | undefined;
    this.SystemSettings = systemSettingsList?.find((item) => item.typeId === 1) ?? (null as any);
    this.allowedDaysBeforeModification = Number(this.SystemSettings?.value ?? 0);

    // ===== internshipDetailsAndLookups =====
    const internshipData = snapshotData['internshipDetailsAndLookups'] as {
      baseInternshipDetails: InternshipDetails;
      internshipModificationDetails: InternshipModificationDetails;
      regions: any[];
      cities: any[];
      capabilitiesHeadquarters: any[];
      halls: any[];
      permenantPlace: any;
      temporaryPlace: any;
    };

    if (!internshipData) {
      console.warn('[DataPlaceStep] No internshipDetailsAndLookups in route data');
      return;
    }

    console.log('[DataPlaceStep] Route data loaded:', {
      hasBaseInternship: !!internshipData.baseInternshipDetails,
      hasModificationDetails: !!internshipData.internshipModificationDetails,
      regionsCount: internshipData.regions?.length,
      citiesCount: internshipData.cities?.length,
      hallsCount: internshipData.halls?.length
    });

    this.internshipDetails = internshipData.baseInternshipDetails;
    this.InternshipModificationDetails = internshipData.internshipModificationDetails;
    this.regions = internshipData.regions;
    this.cities = internshipData.cities;
    this.capabilitiesHeadquarters = internshipData.capabilitiesHeadquarters;
    this.halls = internshipData.halls;
    this.permenantPlace = internshipData.permenantPlace;
    this.temporaryPlace = internshipData.temporaryPlace;

    // Set parentId
    if (this.internshipDetails) {
      this.parentId = Number(this.internshipDetails.id) || null;
    } else if (this.InternshipModificationDetails) {
      this.parentId = Number(
        this.InternshipModificationDetails.meetingRequestModificationGeneralDataModel?.fkParentId ??
        this.InternshipModificationDetails.fkParentId ??
        this.InternshipModificationDetails.fkInternshipId
      ) || null;
    }

    console.log('[DataPlaceStep] parentId:', this.parentId);

    this.patchParentIdSafely();

    // For CREATE mode, set initial checkbox values ONLY if the form hasn't been touched/filled yet
    // The form instance is preserved across steps, so if they go back we shouldn't overwrite it
    if (this.isCreate && this.internshipDetails) {
      const isDatePached = this.dateForm?.get('isDatePached')?.value;
      const isPlacePached = this.placeForm?.get('isPlacePached')?.value;

      if (!isDatePached && this.form.get('isDateChanged')?.value !== true) {
        this.form.get('isDateChanged')?.setValue(false, { emitEvent: false });
      }

      if (!isPlacePached && this.form.get('modifyLocation')?.value !== true) {
        this.form.get('modifyLocation')?.setValue(false, { emitEvent: false });
      }
    }

    this.generalDataForm.patchValue(
      {
        fKParentId: this.parentId,
      },
      { emitEvent: false }
    );

    this.groupedTypes = this.buildTypeGroups();

    // Load base internship if not available but we have modification details
    if (!this.internshipDetails && this.InternshipModificationDetails) {
      this.getBaseInternshipDetails();
    }
  }

  private patchParentIdSafely(): void {
    if (!this.parentId) return;

    const tryPatch = () => {
      const items = this.itemsArray;
      if (!items || items.length < 3) return false;

      const generalForm = items.at(2) as FormGroup | null;
      if (!generalForm || !generalForm.get('fKParentId')) return false;

      generalForm.patchValue({ fKParentId: this.parentId }, { emitEvent: false });
      return true;
    };

    if (tryPatch()) return;
    queueMicrotask(() => tryPatch());
  }

  private initSubscriptions(): void {
    this.initModifyDateSubscription();
    this.initModifyLocationSubscription();
  }

  private initModifyDateSubscription(): void {
    this.form
      .get('isDateChanged')
      ?.valueChanges
      .pipe(
        debounceTime(100),
        takeUntil(this.destroy$)
      )
      .subscribe((checked: boolean) => {
        console.log('[DataPlaceStep] isDateChanged checkbox changed to:', checked);

        if (!checked) {
          // Checkbox unchecked - disable validators
          this.dateCmp?.applyValidators(false);
        } else {
          // Checkbox checked - enable validators and patch if not already done
          if (this.dateCmp) {
            const isAlreadyPatched = this.dateForm.get('isDatePached')?.value === true;

            if (!isAlreadyPatched) {
              // First time checking - patch the data
              let src: any;
              const details = this.InternshipModificationDetails;

              if (this.isCreate) {
                src = this.internshipDetails;
              } else if (this.isDraft) {
                if (details?.meetingRequestModificationGeneralDataModel?.isDateChanged) {
                  src = details.meetingRequestModificationDateModel || details.MeetingRequestModificationDateModel || details;
                } else {
                  src = this.internshipDetails || details;
                }
              } else if (this.isUpdate) {
                if (details?.isDateChanged) {
                  src = details;
                } else {
                  src = this.internshipDetails || details;
                }
              } else {
                src = this.internshipDetails || details;
              }

              if (src) {
                console.log('[DataPlaceStep] Patching date on checkbox check');
                this.dateCmp.applyValidators(true);
                this.dateCmp.patchFromSource(src);
              }
            } else {
              // Already patched - just enable validators
              this.dateCmp.applyValidators(true);
            }
          }
        }

        this.generalDataForm.get('isDateChanged')?.setValue(checked, { emitEvent: false });
      });
  }

  private initModifyLocationSubscription(): void {
    this.form
      .get('modifyLocation')
      ?.valueChanges
      .pipe(
        debounceTime(100),
        takeUntil(this.destroy$)
      )
      .subscribe((checked: boolean) => {
        console.log('[DataPlaceStep] modifyLocation checkbox changed to:', checked);

        if (!checked) {
          // Checkbox unchecked - disable validators
          this.placeCmp?.applyValidators(false);
        } else {
          // Checkbox checked - enable validators and patch if not already done
          if (this.placeCmp) {
            const isAlreadyPatched = this.placeForm.get('isPlacePached')?.value === true;

            if (!isAlreadyPatched) {
              // First time checking - patch the data
              let src: any;
              const details = this.InternshipModificationDetails;

              if (this.isCreate) {
                src = this.internshipDetails;
              } else if (this.isDraft) {
                if (details?.meetingRequestModificationGeneralDataModel?.isPlaceChanged) {
                  src = details.meetingRequestModificationPlaceModel || details.MeetingRequestModificationPlaceModel || details;
                  if (src) src.isPlaceChanged = true;
                } else {
                  src = this.internshipDetails || details;
                }
              } else if (this.isUpdate) {
                if (details?.isPlaceChanged) {
                  src = details;
                } else {
                  src = this.internshipDetails || details;
                }
              } else {
                src = this.internshipDetails || details;
              }

              if (src) {
                console.log('[DataPlaceStep] Patching place on checkbox check');
                this.placeCmp.applyValidators(true);
                this.placeCmp.patchFromSource(src);
              }
            } else {
              // Already patched - just enable validators
              this.placeCmp.applyValidators(true);
            }
          }
        }

        this.generalDataForm.get('isPlaceChanged')?.setValue(checked, { emitEvent: false });
      });
  }

  //#endregion

  //#region stepper hook
  private logInvalidControls(formGroup: FormGroup | FormArray, path = ''): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      const currentPath = path ? `${path}.${key}` : key;

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.logInvalidControls(control, currentPath);
      } else if (control?.invalid) {
        console.error(`Invalid form control found in DataPlaceStepComponent: ${currentPath}`, control.errors);
      }
    });
  }

  async beforeNext(): Promise<boolean> {
    const isDateChanged = !!this.form.get('isDateChanged')?.value;
    const modifyLocation = !!this.form.get('modifyLocation')?.value;

    if (isDateChanged && !isMeetingScheduleChanged(this.dateForm, this.internshipDetails)) {
      this.toast.show('warn', 'INFORMATIVE.CHANGE_DATE_OR_TIME');
      return false;
    }

    // Apply validators based on current checkbox state
    if (this.dateCmp) {
      this.dateCmp.applyValidators(isDateChanged);
    }
    if (this.placeCmp) {
      this.placeCmp.applyValidators(modifyLocation);
    }

    if (!isDateChanged && !modifyLocation) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'يرجى اختيار موقع او تاريخ التعديل',
        detail: '',
      });
      this.form.markAllAsTouched();
      return false;
    }

    if (this.form.invalid) {
      console.error('DataPlaceStepComponent Form is invalid! Logging invalid controls:');
      this.logInvalidControls(this.form);
    }

    this.form.markAllAsTouched();
    return this.form.valid;
  }

  //#endregion

  //#region helpers
  get accordionPanels(): string[] {
    if (!this.form) return [];
    const result: string[] = [];
    if (this.form.get('isDateChanged')?.value) {
      result.push('0');
    }
    if (this.form.get('modifyLocation')?.value) {
      result.push('1');
    }
    return result;
  }

  transelateNameArAndEn(item: any, name: string): string {
    return this.languageService.getLocalizedArAndEn(item, name);
  }
  //#endregion
}
