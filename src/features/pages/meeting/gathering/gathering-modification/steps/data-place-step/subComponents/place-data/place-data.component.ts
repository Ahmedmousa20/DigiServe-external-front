import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import {  FormControl, FormGroup, Validators } from '@angular/forms';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

// PrimeNG standalone components
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';

// Shared directives / components
import { AutoFocusInvalidDirective } from '@shared/directives/auto-focus-invalid.directive';
import { AutoPlaceholderDirective } from '@shared/directives/auto-placeholder.directive';
import { RequiredMarkerDirective } from '@shared/directives/required-marker.directive';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';

// Services
import { ToastService } from '@core/services/shared/toast.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { LanguageService } from '@core/services/shared/language.service';
import { RegionService } from '@core/services/lookups/region.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';


import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { CommonModule } from '@angular/common';

interface LocationTypeOption {
  id: number;
  name: string;
  isPermanent?: boolean;
}

interface TypeItem {
  label: string;
  value: number;
}

export interface TypeGroup {
  label: string;
  items: TypeItem[];
}

export interface CapabilityHeadquarter {
  id: number;
  name: string;
  nameAr: string;
  fkCityId: string;
}

export class Hall {
  declare id : number;
  declare nameAr: string;
  declare nameEn: string;
  declare capacity: number;
  declare totalArea: number;
  declare registerArea: number;
  declare priceForRentPerDay: number;
  declare isPriceIncludesProvidedServices: boolean;
}

@Component({
  selector: 'app-place-data',
  standalone: true,
  templateUrl: './place-data.component.html',
  styleUrl: './place-data.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    // PrimeNG
    Select,
    InputNumber,
    TableModule,
    // Angular forms
    FormsModule,
    ReactiveFormsModule,
    // Shared
    TranslateModule,
    AutoFocusInvalidDirective,
    RequiredMarkerDirective,
    AutoPlaceholderDirective,
    GenericSelectComponent,
    CommonModule
  ],
})
export class PlaceDataComponent implements OnInit {
  //#region Inputs / Outputs

  /** الفورم الخاص بجزء المكان (placeForm) من الـ parent */
  @Input() form!: FormGroup;

  /** الفورم الأب الكامل لو حبيت أعمل updateValueAndValidity عليه */
  @Input() parentForm: FormGroup | null = null;

  /** السورس الأصلي (GatheringDetails أو GatheringModificationDetails) */
  @Input() source: any | null = null;

  /** بيانات الـ lookups (تيجي من الـ parent) */
  @Input() regions: LookupTypeModel[] = [];
  @Input() cities: LookupTypeModel[] = [];
  @Input() capabilitiesHeadquarters: CapabilityHeadquarter[] = [];
  @Input() halls: Hall[] = [];

  /** قيم enum للمكان الدائم والمؤقت + groupedTypes للـ p-select */
  @Input() permenantPlace: any[] = [];
  @Input() groupedTypes: TypeGroup[] = [];

  /**
   * حالة المكان حالياً: دائم / مؤقت
   * مستخدمة في الـ template: @if (isPermenant) { ... }
   */
  @Input() isPermenant = false;

  /**
   * يرجّع للـ parent نوع المكان المختار
   * (id + name + isPermanent)
   */
  @Output() typeChange = new EventEmitter<LocationTypeOption | null>();

  //#endregion

  //#region ViewChilds (ملفات)

  @ViewChild('workplanUploader') workplanUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('ownershipUploader') ownershipUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('bookingUploader') bookingUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('generalPlanUploader') generalPlanUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('municipalUploader') municipalUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('engineeringUploader') engineeringUploader!: ElementRef<HTMLInputElement>;

  //#endregion

  //#region State

  /** القائمة اللي بتظهر في جدول القاعات */
  attendance: { id: number; hallName: string; capacity: number }[] = [];

  /** القاعات المتاحة (محمّلة من الـ parent أو من getHalls) */
  @Input() hallsOptions: Hall[] = []; // لو حابب تفرّق بين القاعات القادمة من الـ parent

  /** القاعة المختارة حالياً من الـ dropdown */
  selectedHall: Hall | null = null;
  showHallRequired = false;

  /** مجموع السعات لكل القاعات المضافة */
  totalCapacity = 0;

  /** نوع المكان المختار من الـ p-select (id فقط) */
  selectedTypeId: number | null = null;

  /** أسماء الملفات المعروضة في واجهة الاستخدام */
  fileNames: Record<string, string | null> = {
    workplan: null,
    ownership: null,
    booking: null,
    generalPlan: null,
    municipal: null,
    engineering: null,
  };

  /** آخر FileID تم تخزينه من خدمة الرفع */
  private storedFileId: string | null = null;

  //#endregion

  //#region Services (inject)

  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private toastr = inject(ToastService);
  private globalFileUploadService = inject(GlobalFileUploadService);
  private lookupService = inject(RegionService);
  private informativeService = inject(InformativeService);

  //#endregion

  //#region Lifecycle

  ngOnInit(): void {
    this.onTypeGroupSelected({ value: this.form.get('fkLocationCategoryId')?.value });
    this.setHallDetailsFromFormHallIds();
    this.handleHallOptions(this.halls);
  }

  /**
   * يستدعيه الـ parent علشان يضيف/يلغي Validators حسب حالة toggle (modifyLocation)
   */
 applyValidators(enabled: boolean): void {
  if (!this.form) return;

  const requiredControls = [
    'fkLocationCategoryId',
    'fkRegionId',
    'fkCityId',
    'fkLocationId',
    'numberRegions',
    'amountOfRentedArea',
    'hallIds',
  ];

  // 1) امسح Validators
  requiredControls.forEach((name) => {
    const c = this.form.get(name);
    if (!c) return;
    c.clearValidators();
    c.setErrors(null);
    c.updateValueAndValidity({ emitEvent: false });
  });

  // 2) لو disabled: خلاص
  if (!enabled) {
    this.form.updateValueAndValidity({ emitEvent: false });
    this.parentForm?.updateValueAndValidity({ emitEvent: false });
    return;
  }

  // 3) لو enabled: required
  requiredControls.forEach((name) => {
    const c = this.form.get(name);
    if (!c) return;
    c.setValidators([Validators.required]);
    c.updateValueAndValidity({ emitEvent: false });
  });

  this.form.updateValueAndValidity({ emitEvent: false });
  this.parentForm?.updateValueAndValidity({ emitEvent: false });
}

  /**
   * يستدعيه الـ parent في سيناريوهات خاصة (لو حبيت) علشان يعمل patch صريح من source
   */

  patchFromSource(src: any): void {
    this.form.get('isPlacePached')?.setValue(true, { emitEvent: false });

    // this.isPermenant = this.permenantPlace.some((p: any) => p.id === src.fkLocationCategoryId);
    this.form.get('fkLocationCategoryId')?.setValue(src.fkLocationCategoryId, {
      emitEvent: false,
    });
    this.onTypeGroupSelected({ value: src.fkLocationCategoryId });
    const selectedEnum =
      this.permenantPlace.find((p: any) => p.id === src.fkLocationCategoryId)

    if (selectedEnum) {
      const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;

      const result: LocationTypeOption = {
        id: selectedEnum.id,
        name: isEn ? selectedEnum.name : selectedEnum.nameAr,
        isPermanent: this.isPermenant,
      };
      this.typeChange.emit(result);
    }
    if (!this.form || !src) return;
    const isPermanent = this.isPermenant;
    const patch: any = {
      // ملفات مشتركة
      // workplanDocId: src.workplanDocId ?? null,
      // productOwnershipDocId: src.productOwnershipDocId ?? null,
      // bokkEventLocationDocId: src.bokkEventLocationDocId ?? null,
      // generalEventPlanDocId: src.generalEventPlanDocId ?? null,
      // eventLayoutDocId: src.eventLayoutDocId ?? null,
      municipalLicense: src.municipalLicense ?? src.municipalLicenseDocId ?? null,
      LocationLink: src.LocationLink ?? src.geoLink ?? null,
    };


      // ===== مكان دائم =====
      patch.fkRegionId = src.fkRegionId ?? null;
      patch.fkCityId = src.fkCityId ?? null;
      patch.fkLocationCategoryId = src.fkLocationCategoryId ?? null;
      patch.fkLocationId = src.fkLocationId ?? null;

      patch.numberRegions = src.numberRegions ?? src.numberRegions;

      // patch.eventVenueSpace = src.eventVenueSpace;

      patch.amountOfRentedArea = src.amountOfRentedArea;

      const hallsFromSrc = this.extractHallIds(src);

      patch.hallIds = hallsFromSrc;
      patch.halls = [];

      // مسح النصوص المؤقتة
      patch.region = null;
      patch.city = null;
      patch.neighborhood = null;
      patch.street = null;
      patch.locationDescription = null;

    // else {
    //   // ===== مكان مؤقت =====
    //   patch.fkRegionId = null;
    //   patch.fkCityId = null;
    //   patch.fkLocationCategoryId = src.fkLocationCategoryId ?? null;
    //   patch.fkLocationId = null;
    //   patch.numberRegions = null;
    //   patch.eventVenueSpace = null;
    //   patch.amountOfRentedArea = null;
    //   patch.hallIds = [];
    //   patch.halls = [];

    //   patch.region = src.region?.lookupAr ?? src.regionName ?? null;
    //   patch.city = src.city?.lookupAr ?? src.cityName ?? null;
    //   patch.neighborhood = src.neighborhood ?? src.neighborhood ?? null;
    //   patch.street = src.street ?? src.streetText ?? null;
    //   patch.locationDescription = src.locationDescription ?? src.locationDescription ?? null;
    //   patch.LocationLink = src.locationLink ?? src.locationLink ?? null;
    // }

    this.form.patchValue(patch, { emitEvent: false });
    this.form.updateValueAndValidity({ emitEvent: false });

    // بعد الـ patch نعيد بناء attendance من hallIds
    this.setHallDetailsFromFormHallIds();
    this.handleHallOptions(this.halls);
  }

  //#endregion

  //#region Form helpers

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  //#endregion

  //#region Region / City / Lookups

  /** تغيير المنطقة: نحدّث fkRegionId و نصفر المدينة والموقع */
  onRegionChange(regionId: any): void {
    this.form.get('fkRegionId')?.setValue(regionId);
    this.form.get('fkCityId')?.reset();
    this.form.get('fkLocationId')?.reset();
  }

  /** تستخدمها الـ GenaricSelect في template */
  getCitiesByRegion = (regionId: number) => {
    return this.lookupService.getSubLookupByLookupId(regionId);
  };

  getCapabilitiesHeadquarters = (fkCityId: number) => {
    return this.informativeService.getCapabilitiesHeadquarters(fkCityId);
  };

  getHalls = (locationId: number) => {
    return this.informativeService.getHalls(locationId);
  };

  //#endregion

  //#region Halls (إضافة / حذف / حساب السعة)

  /** إعادة بناء attendance من قيمة hallIds في الفورم */
  private setHallDetailsFromFormHallIds(): void {
    const hallIdsCtrl = this.form.get('hallIds');
    if (!hallIdsCtrl) return;

    const hallIds: number[] = hallIdsCtrl.value || [];
    if (!hallIds.length || !this.halls?.length) {
      this.attendance = [];
      this.totalCapacity = 0;
      return;
    }

    this.attendance = hallIds
      .map((id) => {
        const hall = this.halls.find((h) => h.id === id);
        if (!hall) return null;
        return {
          id: hall.id,
          hallName: this.languageService.getCurrentLanguage() === 'ar' ? hall.nameAr : hall.nameEn,
          capacity: hall.capacity,
        };
      })
      .filter((x): x is { id: number; hallName: string; capacity: number } => !!x);

    this.recalculateTotalCapacity();
  }
private extractHallIds(src: any): number[] {
  if (!src) return [];

  // 1) لو hallIds موجودة جاهزة
  if (Array.isArray(src.hallIds) && src.hallIds.length) {
    return src.hallIds.filter((x: any) => typeof x === 'number');
  }

  // 2) لو halls objects
  if (Array.isArray(src.halls) && src.halls.length) {
    return src.halls
      .map((h: any) => h?.fkHallId ?? h?.hallId ?? h?.id ?? null)
      .filter((id: any) => typeof id === 'number');
  }

  // 3) لو modification halls
  if (Array.isArray(src.gatheringModificationHalls) && src.gatheringModificationHalls.length) {
    return src.gatheringModificationHalls
      .map((h: any) => h?.fkHallId ?? h?.hallId ?? h?.id ?? null)
      .filter((id: any) => typeof id === 'number');
  }

  return [];
}


  /** تُستدعى من الـ template عبر (optionsLoaded) من الـ GenaricSelect */
  handleHallOptions(options: Hall[]): void {
    this.halls = options;

    const hallIds: number[] = this.form.get('hallIds')?.value || [];

    if (hallIds.length && this.attendance.length === 0) {
      this.attendance = hallIds
        .map((id) => {
          const hall = options.find((h) => h.id === id);
          if (!hall) return null;
          return {
            id: hall.id,
            hallName: hall.nameAr ?? `قاعة رقم ${hall.id}`,
            capacity: hall.capacity,
          };
        })
        .filter((x): x is { id: number; hallName: string; capacity: number } => !!x);
      this.recalculateTotalCapacity();
    }
  }

  /** عند اختيار قاعة من الـ dropdown */
  onHallSelected(selectedId: number): void {
    this.selectedHall = this.halls.find((m) => m.id === selectedId) ?? null;
    if (this.selectedHall) this.showHallRequired = false;

    const hallIdsCtrl = this.form.get('hallIds');
    const current: number[] = (hallIdsCtrl?.value as number[] | null) ?? [];

    if (current.length === 0 && this.attendance.length === 0 && this.selectedHall) {
      this.addHall();
    }
  }

  /** إضافة القاعة المختارة لـ hallIds + جدول attendance */
  addHall(): void {
    const hallIdsCtrl = this.form.get('hallIds');
    if (!hallIdsCtrl) {
      return;
    }

    if (!this.selectedHall) {
      this.showHallRequired = true;
      return;
    }

    const hallId = this.selectedHall.id;
    const current: number[] = (hallIdsCtrl.value as number[] | null) ?? [];

    if (current.includes(hallId)) {
      this.toastr.messageService.add({
        severity: 'warn',
        summary: 'تحذير',
        detail: 'هذه القاعة مضافة بالفعل',
      });
      return;
    }

    hallIdsCtrl.setValue([...current, hallId]);

    this.attendance = [
      ...this.attendance,
      {
        id: hallId,
        hallName: this.selectedHall.nameAr ?? `قاعة رقم ${hallId}`,
        capacity: this.selectedHall.capacity,
      },
    ];

    this.recalculateTotalCapacity();

    this.form.get('hallIdToAdd')?.setValue(null);
  }

  /** حذف قاعة من الفورم والجدول */
  removeHall(row: { id: number }): void {
    const hallIdsCtrl = this.form.get('hallIds');
    if (!hallIdsCtrl) return;

    const current: number[] = (hallIdsCtrl.value as number[] | null) ?? [];
    hallIdsCtrl.setValue(current.filter((id) => id !== row.id));

    this.attendance = this.attendance.filter((x) => x.id !== row.id);
    this.recalculateTotalCapacity();
  }

  /** نسبة التغطية بالنسبة لسعة افتراضية 1000 */
  getCapacityPercent(): number {
    return Math.min((this.totalCapacity / 1000) * 100, 100);
  }

  private recalculateTotalCapacity(): void {
    this.totalCapacity = this.attendance.reduce((sum, item) => sum + (item.capacity || 0), 0);
  }

  //#endregion

  //#region نوع المكان (دائم / مؤقت) و init من الـ source

  /** اختيار نوع المكان من p-select */
  onTypeGroupSelected(event: any): void {
    const selectedId = event.value as number;
    this.selectedTypeId = selectedId;

    const isInPermanent = this.permenantPlace.some((p: any) => p.id === selectedId);
    this.isPermenant = isInPermanent;

    this.form.patchValue(
      {
        fkLocationCategoryId: selectedId,
      },
      { emitEvent: false }
    );

    this.applyValidators(true);

    const selectedEnum =
      this.permenantPlace.find((p: any) => p.id === selectedId)

    if (selectedEnum) {
      const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;

      const result: LocationTypeOption = {
        id: selectedEnum.id,
        name: isEn ? selectedEnum.name : selectedEnum.nameAr,
        isPermanent: isInPermanent,
      };
      this.typeChange.emit(result);
    } else {
      this.typeChange.emit(null);
    }
  }

  /** محاولة استنتاج النوع من الـ source (fkLocationCategoryId) مرة واحدة فقط */

  //#endregion
hasCtrl(name: string): boolean {
  return !!this.form?.get(name);
}

canRenderGenericSelect(controlName: string, dependsOn?: string): boolean {
  if (!this.form) return false;
  if (!this.form.get(controlName)) return false;
  if (dependsOn && !this.form.get(dependsOn)) return false;
  return true;
}


}
