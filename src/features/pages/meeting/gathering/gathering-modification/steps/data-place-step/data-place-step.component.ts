import { Component, inject, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccordionModule } from 'primeng/accordion';
import { TranslatePipe } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ToastService } from '@core/services/shared/toast.service';
import { isMeetingScheduleChanged } from '@shared/utils/meeting-modification-changes.util';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';
import { GatheringModificationDetails } from '@shared/models/features/gathering/Modification/gatheringModification-details';
import { Subject, takeUntil } from 'rxjs';
import { DateTimeDateComponent } from './subComponents/date-time-date/date-time-date.component';
import {
  CapabilityHeadquarter,
  Hall,
  PlaceDataComponent,
  TypeGroup,
} from './subComponents/place-data/place-data.component';
import { LookupTypeModel } from '@/features/lookups/base-lookup-model';
import { LanguageService } from '@/services/shared/language.service';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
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
    TranslatePipe,
    DateTimeDateComponent,
    PlaceDataComponent,
  ],
})
export class DataPlaceStepComponent implements OnInit, OnDestroy, FormWizardStepComponent {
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
  gatheringDetails!: GatheringDetails;
  GatheringModificationDetails!: GatheringModificationDetails;
  SystemSettings!: SystemSettings;
  isPermanent = false;
  selectedType: LocationTypeOption | null = null;
  allowedDaysBeforeModification = 0;

  private destroy$ = new Subject<void>();
  // private initialized = false;
  isUpdate = false;
  isCreate = false;
  // لو هتستخدمها في التمبلت مع place child
  // attendance: any[] = [];
  regions: LookupTypeModel[] = [];
  cities: LookupTypeModel[] = [];
  capabilitiesHeadquarters: CapabilityHeadquarter[] = [];
  permenantPlace: any[] = [];
  temporaryPlace: any[] = [];
  groupedTypes: TypeGroup[] = [];
  halls: Hall[] = [];
  //#endregion

  //#region getters
  get itemsArray(): FormArray {
    return this.form.get('items') as FormArray;
  }
  // index 0 -> مكان
  get placeForm(): FormGroup {
    return this.itemsArray.at(0) as FormGroup;
  }
  // index 1 -> تاريخ
  get dateForm(): FormGroup {
    return this.itemsArray.at(1) as FormGroup;
  }
  // index 2 -> بيانات عامة
  get generalDataForm(): FormGroup {
    return this.itemsArray.at(2) as FormGroup;
  }
  //#endregion
  //#region lifecycle
  ngOnInit(): void {
    this.initRouteFlags();
    this.initRouteData();
    this.initSubscriptions();
  }

  private buildTypeGroups(): TypeGroup[] {
    const langIsEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;

    return [
      {
        label: 'الدائم',
        items: this.permenantPlace.map((x) => ({
          label: langIsEn ? x.name : x.nameAr,
          value: x.id,
        })),
      },
      // ,
      // {
      //   label: 'المؤقت',
      //   items: this.temporaryPlace.map((x) => ({
      //     label: langIsEn ? x.name : x.nameAr,
      //     value: x.id,
      //   })),
      // },
    ];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // ngAfterViewInit(): void {
  //   const details = this.GatheringModificationDetails;

  //   // Patch المكان / التاريخ حسب هل سبق وتم Patch في الفورم أم لا
  //   this.patchPlaceOnInit(details);
  //   this.patchDateOnInit(details);
  // }
  //#endregion
  //#region init helpers
  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
  }

  private initRouteData(): void {
    const snapshotData = this.route.snapshot.data;

    // ===== SystemSettings =====
    const systemSettingsList = snapshotData['SystemSettings']?.list as SystemSettings[] | undefined;

    this.SystemSettings = systemSettingsList?.find((item) => item.typeId === 1) ?? (null as any);

    this.allowedDaysBeforeModification = Number(this.SystemSettings?.value ?? 0);

    // ===== gatheringDetailsAndLookups =====
    const gatheringData = snapshotData['gatheringDetailsAndLookups'] as {
      baseGatheringDetails: GatheringDetails;
      gatheringModificationDetails: GatheringModificationDetails;
      regions: any[];
      cities: any[];
      capabilitiesHeadquarters: any[];
      halls: any[];
      permenantPlace: any;
      temporaryPlace: any;
    };

    this.gatheringDetails = gatheringData.baseGatheringDetails;
    this.GatheringModificationDetails = gatheringData.gatheringModificationDetails;
    this.regions = gatheringData.regions;
    this.cities = gatheringData.cities;
    this.capabilitiesHeadquarters = gatheringData.capabilitiesHeadquarters;
    this.halls = gatheringData.halls;
    this.permenantPlace = gatheringData.permenantPlace;
    this.temporaryPlace = gatheringData.temporaryPlace;

    // buildTypeGroups بعد ما كل الـ lookups اتظبطت
    this.groupedTypes = this.buildTypeGroups();
    this.generalDataForm.patchValue(
      {
        fKParentId: this.gatheringDetails.id ?? null,
        id: this.GatheringModificationDetails?.id ?? null,
      },
      { emitEvent: false }
    );
  }

  private initSubscriptions(): void {
    // 1) إعداد وضع التعديل (Update)
    if (this.isUpdate) {
      this.initUpdateSection();
    }

    // 2) الاشتراك في تغيّر تعديل التاريخ
    this.initModifyDateSubscription();

    // 3) الاشتراك في تغيّر تعديل المكان
    this.initModifyLocationSubscription();
  }

  /** تهيئة حالة التعديل لأول مرة */
  private initUpdateSection(): void {
    const details = this.GatheringModificationDetails;

    // requestNumber
    this.generalDataForm.get('requestNumber')?.setValue(details.requestNumber);

    // قيم toggles بدون firing للـ subscriptions
    this.form.get('modifyLocation')?.setValue(details.isPlaceChanged, { emitEvent: false });

    this.form.get('isDateChanged')?.setValue(details.isDateChanged, { emitEvent: false });
    this.form.get('isPlaceChanged')?.setValue(details.isPlaceChanged, { emitEvent: false });

    this.form.get('isDateChanged')?.setValue(details.isDateChanged, { emitEvent: false });

    this.generalDataForm
      .get('isDateChanged')
      ?.setValue(details.isDateChanged, { emitEvent: false });

    this.generalDataForm
      .get('isPlaceChanged')
      ?.setValue(details.isPlaceChanged, { emitEvent: false });

    // نضمن إن الـ ViewChilds جاهزين

    // Patch المكان / التاريخ حسب هل سبق وتم Patch في الفورم أم لا
    this.patchPlaceOnInit(details);
    this.patchDateOnInit(details);
  }

  /** Patch المكان عند فتح التعديل لأول مرة */
  private patchPlaceOnInit(details: any): void {
    const isPlacePatched = this.placeForm.get('isPlacePached')?.value === true;

    const tryPatch = (triesLeft = 10) => {
      // لو لسه مش جاهز، استنى شوية وحاول تاني
      if (!this.placeCmp) {
        if (triesLeft <= 0) return;
        setTimeout(() => tryPatch(triesLeft - 1), 50);
        return;
      }

      // جاهز -> نفذ patch
      const payload = isPlacePatched ? this.placeForm.value : details;
      this.placeCmp.patchFromSource(payload);
    };

    tryPatch();
  }

  /** Patch التاريخ عند فتح التعديل لأول مرة */
  private patchDateOnInit(details: any): void {
    // if (!this.dateCmp) return;

    const isDatePatched = this.dateForm.get('isDatePached')?.value === true;
    setTimeout(() => {
      if (isDatePatched) {
        // لو الفورم كان متخزن فيه تعديلات سابقة
        this.dateCmp.patchFromSource(this.dateForm.value);
      } else {
        // أول مرة → خُد من GatheringModificationDetails
        this.dateCmp.patchFromSource(details);
      }
    });
  }

  /** الاشتراك في toggle تعديل التاريخ */
  private initModifyDateSubscription(): void {
    this.form
      .get('isDateChanged')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((v: boolean) => {
        // المصدر الأساسي
        let src = this.isCreate ? this.gatheringDetails : this.GatheringModificationDetails;

        if (!v) {
          // إلغاء تعديل التاريخ
          if (this.dateCmp) {
            this.dateCmp.applyValidators(false);
          }

          this.form.get('pachedDate')?.setValue(false, { emitEvent: false });
        } else {
          // تفعيل تعديل التاريخ

          // في حالة التعديل، لو التاريخ ما كانش متغيّر قبل كده → خُد من gatheringDetails
          if (this.isUpdate && !this.GatheringModificationDetails.isDateChanged) {
            src = this.gatheringDetails;
          }

          // نستنى Angular يرندر الـ component
          setTimeout(() => {
            if (this.dateCmp && src) {
              this.form.get('pachedDate')?.setValue(true, { emitEvent: false });

              this.dateCmp.patchFromSource(src);
              this.dateCmp.applyValidators(true);
            }
          });
        }

        // sync مع generalDataForm
        this.generalDataForm.get('isDateChanged')?.setValue(v, { emitEvent: false });
      });
  }

  /** الاشتراك في toggle تعديل المكان */
  private initModifyLocationSubscription(): void {
    this.form
      .get('modifyLocation')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((v: boolean) => {
        // this.cd.detectChanges();

        // المصدر الأساسي
        let src = this.isCreate ? this.gatheringDetails : this.GatheringModificationDetails;

        if (!v) {
          // إلغاء تعديل المكان
          this.form.get('pachedPlace')?.setValue(false, { emitEvent: false });

          if (this.placeCmp) {
            this.placeCmp.applyValidators(false);
          }
        } else {
          // تفعيل تعديل المكان
          if (this.isUpdate && !this.GatheringModificationDetails.isPlaceChanged) {
            src = this.gatheringDetails;
          }
          setTimeout(() => {
            if (this.placeCmp && src) {
              this.placeCmp.patchFromSource(src);
              this.placeCmp.applyValidators(true);

              this.form.get('pachedPlace')?.setValue(true, { emitEvent: false });
            }
          });
        }

        // sync مع generalDataForm
        this.generalDataForm.get('isPlaceChanged')?.setValue(v, { emitEvent: false });
      });
  }

  //#endregion

  //#region stepper hook
  async beforeNext(): Promise<boolean> {
    if (this.dateCmp) {
      this.dateCmp.applyValidators(this.form.get('isDateChanged')?.value);
    }
    if (this.placeCmp) {
      this.placeCmp.applyValidators(this.form.get('modifyLocation')?.value);
    }

    const isDateChanged = !!this.form.get('isDateChanged')?.value;
    const modifyLocation = !!this.form.get('modifyLocation')?.value;

    if (isDateChanged && !isMeetingScheduleChanged(this.dateForm, this.gatheringDetails)) {
      this.toast.show('warn', 'INFORMATIVE.CHANGE_DATE_OR_TIME');
      return false;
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
