import { Component, inject, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccordionModule } from 'primeng/accordion';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ToastService } from '@core/services/shared/toast.service';
import { isMeetingScheduleChanged } from '@shared/utils/meeting-modification-changes.util';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { Subject, takeUntil } from 'rxjs';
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
import { LectureDetails } from '@shared/models/features/Lecture/lectureDetails';
import { LectureModificationDetails } from '@shared/models/features/Lecture/modification/lecture.modification.details';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { TimeValidationServiceToDateComponent } from '@shared/services/time-validation-service-to-date-component.service';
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
export class DataPlaceStepComponent implements OnInit, OnDestroy, FormWizardStepComponent {
  //#region injections
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private cd = inject(ChangeDetectorRef);
  private languageService = inject(LanguageService);
  private timeValidationService = inject(TimeValidationServiceToDateComponent);
  //#endregion

  //#region stepper contract / state
  form!: FormGroup;
  stepper!: StepperApi;
  @ViewChild(DateTimeDateComponent) dateCmp!: DateTimeDateComponent;
  @ViewChild(PlaceDataComponent) placeCmp!: PlaceDataComponent;
  lectureDetails!: LectureDetails;
  LectureModificationDetails!: LectureModificationDetails;
  SystemSettings!: SystemSettings;
  isPermanent = false;
  selectedType: LocationTypeOption | null = null;
  allowedDaysBeforeModification = 0;
  Fees = PaymentSalaryServicesEnum.LECTURE;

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
  ngAfterViewInit(): void {

    const details = this.LectureModificationDetails;
    // Patch المكان / التاريخ حسب هل سبق وتم Patch في الفورم أم لا
    this.patchPlaceOnInit(details);
    this.patchDateOnInit(details);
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
    ];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  onModifyLocationChange(event: any) {
    this.cd.detectChanges();
  }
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

    // ===== lectureDetailsAndLookups =====
    const lectureData = snapshotData['lectureDetailsAndLookups'] as {
      baseLectureDetails: LectureDetails;
      lectureModificationDetails: LectureModificationDetails;
      regions: any[];
      cities: any[];
      capabilitiesHeadquarters: any[];
      halls: any[];
      permenantPlace: any;
      temporaryPlace: any;
    };

    this.lectureDetails = lectureData.baseLectureDetails;
    this.LectureModificationDetails = lectureData.lectureModificationDetails;
    this.regions = lectureData.regions;
    this.cities = lectureData.cities;
    this.capabilitiesHeadquarters = lectureData.capabilitiesHeadquarters;
    this.halls = lectureData.halls;
    this.permenantPlace = lectureData.permenantPlace;
    this.temporaryPlace = lectureData.temporaryPlace;

    // buildTypeGroups بعد ما كل الـ lookups اتظبطت
    this.groupedTypes = this.buildTypeGroups();
    this.generalDataForm.patchValue(
      {
        fKParentId: this.lectureDetails.id ?? null,
        id: this.LectureModificationDetails?.id ?? null,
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
    const details = this.LectureModificationDetails;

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

    // // Patch المكان / التاريخ حسب هل سبق وتم Patch في الفورم أم لا
    // this.patchPlaceOnInit(details);
    // this.patchDateOnInit(details);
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

  // /** Patch التاريخ عند فتح التعديل لأول مرة */
  private patchDateOnInit(details: any): void {
    // if (!this.dateCmp) return;

    const isDatePatched = this.dateForm.get('isDatePached')?.value === true;
    setTimeout(() => {
      if (isDatePatched) {
        // لو الفورم كان متخزن فيه تعديلات سابقة
        this.dateCmp.patchFromSource(this.dateForm.value);
      } else {
        // أول مرة → خُد من LectureModificationDetails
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
        let src = this.isCreate ? this.lectureDetails : this.LectureModificationDetails;

        if (!v) {
          // إلغاء تعديل التاريخ
          if (this.dateCmp) {
            this.dateCmp.applyValidators(false);
          }

          this.form.get('pachedDate')?.setValue(false, { emitEvent: false });
        } else {
          // تفعيل تعديل التاريخ

          // في حالة التعديل، لو التاريخ ما كانش متغيّر قبل كده → خُد من lectureDetails
          if (this.isUpdate && !this.LectureModificationDetails.isDateChanged) {
            src = this.lectureDetails;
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
        let src = this.isCreate ? this.lectureDetails : this.LectureModificationDetails;

        if (!v) {
          // إلغاء تعديل المكان
          this.form.get('pachedPlace')?.setValue(false, { emitEvent: false });

          if (this.placeCmp) {
            this.placeCmp.applyValidators(false);
          }
        } else {
          // تفعيل تعديل المكان
          if (this.isUpdate && !this.LectureModificationDetails.isPlaceChanged) {
            src = this.lectureDetails;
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

    if (isDateChanged && !isMeetingScheduleChanged(this.dateForm, this.lectureDetails)) {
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
    if (!this.form.valid) return false;

    return !isDateChanged || this.timeValidationService.validateTimeRange(
      this.dateForm.get('issueAppointment')?.value,
      this.dateForm.get('dueAppointment')?.value
    );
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
