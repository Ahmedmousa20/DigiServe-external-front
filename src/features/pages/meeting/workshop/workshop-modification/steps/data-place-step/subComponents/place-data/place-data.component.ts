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

   /** السورس الأصلي (WorkshopDetails أو LectureModificationDetails) */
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

   /** القائمة اللي بتظهر في جدول القاعات */
   attendance: { id: number; hallName: string; capacity: number }[] = [];

   /** القاعات المتاحة (محمّلة من الـ parent أو من getHalls) */
   @Input() hallsOptions: Hall[] = []; // لو حابب تفرّق بين القاعات القادمة من الـ parent

   /** القاعة المختارة حالياً من الـ dropdown */
   selectedHall: Hall | null = null;

   /** مجموع السعات لكل القاعات المضافة */
   totalCapacity = 0;

   /** نوع المكان المختار من الـ p-select (id فقط) */
   selectedTypeId: number | null = null;

   /** Total attendees from general data step (passed from parent) */
   @Input() totalAttendees: number = 0;


   //#endregion

   //#region Services (inject)

   private translate = inject(TranslateService);
   private languageService = inject(LanguageService);
   private toastr = inject(ToastService);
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

   requiredControls.forEach((name) => {
     const ctrl = this.form.get(name);
     if (!ctrl) return;

     ctrl.clearValidators();
     ctrl.setErrors(null);
     if (enabled) ctrl.setValidators([Validators.required]);
     ctrl.updateValueAndValidity({ emitEvent: false });
   });

   this.form.updateValueAndValidity({ emitEvent: false });
   // this.parentForm?.updateValueAndValidity({ emitEvent: false });
 }

   /**
    * يستدعيه الـ parent في سيناريوهات خاصة (لو حبيت) علشان يعمل patch صريح من source
    */

 patchFromSource(src: any): void {
   if (!this.form || !src) return;

   // Patch directly from source
   this.form.patchValue(src, { emitEvent: false });

   // Override specific values that need different handling
   this.form.patchValue({
     isPlacePached: true,
     hallIds: this.extractHallIds(src),
     halls: []
   }, { emitEvent: false });

   // Handle type selection and emit event
   this.onTypeGroupSelected({ value: src.fkLocationCategoryId });

   const selectedEnum = this.permenantPlace.find((p: any) => p.id === src.fkLocationCategoryId);
   const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;

   this.typeChange.emit(selectedEnum ? {
     id: selectedEnum.id,
     name: isEn ? selectedEnum.name : selectedEnum.nameAr,
     isPermanent: this.isPermenant,
   } : null);

   // Update form and rebuild attendance
   this.form.updateValueAndValidity({ emitEvent: false });
   this.setHallDetailsFromFormHallIds();
   this.handleHallOptions(this.halls);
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
   if (Array.isArray(src.lectureModificationHalls) && src.lectureModificationHalls.length) {
     return src.lectureModificationHalls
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
       this.toastr.show('error', 'يرجى اختيار قاعة أولاً', '');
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

   /**
    * Get total attendees from the parent (passed as input)
    */
   get _totalAttendees(): number {
     return this.totalAttendees || 0;
   }

   /**
    * Get remaining capacity (total attendees - covered capacity)
    */
   get remainingCapacity(): number {
     return Math.max(0, this._totalAttendees - this.totalCapacity);
   }

   /**
    * Get coverage percentage for progress bar
    */
   get coveragePercentage(): number {
     if (this._totalAttendees === 0) return 0;
     return Math.min(100, (this.totalCapacity / this._totalAttendees) * 100);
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
 // hasCtrl(name: string): boolean {
 //   return !!this.form?.get(name);
 // }

 canRenderGenericSelect(controlName: string, dependsOn?: string): boolean {
   if (!this.form) return false;
   if (!this.form.get(controlName)) return false;
   if (dependsOn && !this.form.get(dependsOn)) return false;
   return true;
 }
}
