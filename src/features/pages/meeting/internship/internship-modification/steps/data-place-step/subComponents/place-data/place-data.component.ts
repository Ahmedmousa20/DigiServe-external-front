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
  ChangeDetectorRef
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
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
import { InputText } from 'primeng/inputtext';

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
  totalArea: number;
}

export class Hall {
  declare id: number;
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
    CommonModule,
    InputText
  ],
})
export class PlaceDataComponent implements OnInit {
  //#region Inputs / Outputs
  @Input() form!: FormGroup;
  @Input() parentForm: FormGroup | null = null;
  @Input() source: any | null = null;
  @Input() regions: LookupTypeModel[] = [];
  @Input() cities: LookupTypeModel[] = [];
  @Input() capabilitiesHeadquarters: CapabilityHeadquarter[] = [];
  @Input() halls: Hall[] = [];
  @Input() permenantPlace: any[] = [];
  @Input() groupedTypes: TypeGroup[] = [];
  @Input() isPermenant = false;
  @Input() hallsOptions: Hall[] = [];

  @Output() typeChange = new EventEmitter<LocationTypeOption | null>();
  //#endregion

  //#region ViewChilds
  @ViewChild('workplanUploader') workplanUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('ownershipUploader') ownershipUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('bookingUploader') bookingUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('generalPlanUploader') generalPlanUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('municipalUploader') municipalUploader!: ElementRef<HTMLInputElement>;
  @ViewChild('engineeringUploader') engineeringUploader!: ElementRef<HTMLInputElement>;
  //#endregion

  //#region State
  attendance: { id: number; hallName: string; capacity: number }[] = [];
  selectedHall: Hall | null = null;
  showHallRequired = false;
  totalCapacity = 0;
  selectedTypeId: number | null = null;
  fileNames: Record<string, string | null> = {
    workplan: null,
    ownership: null,
    booking: null,
    generalPlan: null,
    municipal: null,
    engineering: null,
  };
  private storedFileId: string | null = null;
  isPatching = false; // Made public so parent can check state

  /** Reset the patching state to allow re-patching */
  resetPatchState(): void {
    this.isPatching = false;
    this.form?.get('isPlacePached')?.setValue(false, { emitEvent: false });
  }
  //#endregion

  //#region Services
  private translate = inject(TranslateService);
  private languageService = inject(LanguageService);
  private toastr = inject(ToastService);
  private globalFileUploadService = inject(GlobalFileUploadService);
  private lookupService = inject(RegionService);
  private informativeService = inject(InformativeService);
  private cdr = inject(ChangeDetectorRef);
  //#endregion

  //#region Lifecycle
  ngOnInit(): void {
    // Initialize type group selection without applying validators
    // Validators are managed by the parent component based on the modifyLocation checkbox
    const currentCategory = this.form.get('fkLocationCategoryId')?.value;
    if (currentCategory) {
      this.selectedTypeId = currentCategory;
      const isInPermanent = this.permenantPlace.some((p: any) => p.id === currentCategory);
      this.isPermenant = isInPermanent;
    }
    this.setHallDetailsFromFormHallIds();
    this.handleHallOptions(this.halls);
  }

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
      const c = this.form.get(name);
      if (!c) return;
      c.clearValidators();
      c.setErrors(null);
      c.updateValueAndValidity({ emitEvent: false });
    });

    if (!enabled) {
      this.form.updateValueAndValidity({ emitEvent: false });
      this.parentForm?.updateValueAndValidity({ emitEvent: false });
      return;
    }

    requiredControls.forEach((name) => {
      const c = this.form.get(name);
      if (!c) return;
      c.setValidators([Validators.required]);
      c.updateValueAndValidity({ emitEvent: false });
    });

    this.form.updateValueAndValidity({ emitEvent: false });
    this.parentForm?.updateValueAndValidity({ emitEvent: false });
  }

  async patchFromSource(src: any): Promise<void> {
    if (!this.form || !src || this.isPatching) return;

    this.isPatching = true;

    try {
      this.form.get('isPlacePached')?.setValue(true, { emitEvent: false });

      // 1. Set location category first
      const fkLocationCategoryId = src.fkLocationCategoryId ?? null;
      if (fkLocationCategoryId) {
        this.form.patchValue({ fkLocationCategoryId }, { emitEvent: true });
        this.onTypeGroupSelected({ value: fkLocationCategoryId });
      }

      // 2. Build patch object
      const patch: any = {
        municipalLicense: src.municipalLicense ?? src.municipalLicenseDocId ?? null,
        LocationLink: src.LocationLink ?? src.geoLink ?? null,
        fkRegionId: src.fkRegionId ?? null,
        fkCityId: src.fkCityId ?? null,
        fkLocationId: src.fkLocationId ?? null,
        numberRegions: src.numberRegions ?? null,
        amountOfRentedArea: src.amountOfRentedArea ?? null,
      };

      // 3. Patch basic fields first
      this.form.patchValue(patch, { emitEvent: false });

      if (patch.fkRegionId)
        this.form.get('fkRegionId')?.setValue(patch.fkRegionId, { emitEvent: false });
      if (patch.fkCityId) this.form.get('fkCityId')?.setValue(patch.fkCityId, { emitEvent: false });
      if (patch.fkLocationId)
        this.form.get('fkLocationId')?.setValue(patch.fkLocationId, { emitEvent: false });

      // 4. Load dependent data sequentially
      if (patch.fkRegionId) {
        await this.loadCitiesForRegion(patch.fkRegionId);
        // Wait a bit for cities to be available
        await this.delay(100);
      }

      if (patch.fkCityId) {
        await this.loadLocationsForCity(patch.fkCityId);
        await this.delay(100);
      }

      if (patch.fkLocationId) {
        await this.loadHallsForLocation(patch.fkLocationId);
        await this.delay(100);

        // Update eventVenueSpace
        const selectedLocation = this.capabilitiesHeadquarters.find(
          (l) => l.id === patch.fkLocationId
        );
        if (selectedLocation) {
          this.form
            .get('eventVenueSpace')
            ?.setValue(selectedLocation.totalArea, { emitEvent: false });
        }
      }

      // 5. Extract and set hall IDs
      const hallsFromSrc = this.extractHallIds(src);
      this.form.patchValue({ hallIds: hallsFromSrc }, { emitEvent: false });

      // 6. Wait for halls to be loaded, then build attendance
      await this.delay(200);
      this.setHallDetailsFromFormHallIds();

      // 7. Final update
      this.form.updateValueAndValidity({ emitEvent: false });
      this.parentForm?.updateValueAndValidity({ emitEvent: false });

      this.cdr.markForCheck(); // Update UI in OnPush component

      // Reset isPatching later
      setTimeout(() => {
        this.isPatching = false;
        this.cdr.markForCheck();
      }, 200);
    } catch (e) {
      this.isPatching = false;
      this.cdr.markForCheck();
      console.error(e);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async loadCitiesForRegion(regionId: number): Promise<void> {
    try {
      const result = await this.getCitiesByRegion(regionId).toPromise();
      this.cities = result ?? [];
    } catch (error) {
      console.error('Error loading cities:', error);
      this.cities = [];
    }
  }

  private async loadLocationsForCity(cityId: number): Promise<void> {
    try {
      const result = await this.getCapabilitiesHeadquarters(cityId).toPromise();
      this.capabilitiesHeadquarters = result ?? [];
    } catch (error) {
      console.error('Error loading locations:', error);
      this.capabilitiesHeadquarters = [];
    }
  }

  private async loadHallsForLocation(locationId: number): Promise<void> {
    try {
      const result = await this.getHalls(locationId).toPromise();
      this.halls = result ?? [];
      this.handleHallOptions(this.halls);
    } catch (error) {
      console.error('Error loading halls:', error);
      this.halls = [];
    }
  }
  //#endregion

  //#region Form helpers
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#endregion

  //#region Region / City / Lookups
  onRegionChange(regionId: any): void {
    this.form.get('fkRegionId')?.setValue(regionId);
    this.form.get('fkCityId')?.reset();
    this.form.get('fkLocationId')?.reset();
    this.attendance = [];
    this.totalCapacity = 0;
  }

  getCitiesByRegion = (regionId: number) => {
    return this.lookupService.getSubLookupByLookupId(regionId);
  };

  getCapabilitiesHeadquarters = (fkCityId: number) => {
    return this.informativeService.getCapabilitiesHeadquarters(fkCityId);
  };

  getHalls = (locationId: number) => {
    return this.informativeService.getHalls(locationId);
  };

  onLocationChange(locationId: number): void {
    const selectedLocation = this.capabilitiesHeadquarters.find((l) => l.id === locationId);
    if (selectedLocation) {
      this.form.get('eventVenueSpace')?.setValue(selectedLocation.totalArea);
    }
    this.form.get('hallIdToAdd')?.reset();
    this.attendance = [];
    this.totalCapacity = 0;
    this.form.get('hallIds')?.setValue([]);
  }

  isCurrentLanguageEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
  //#endregion

  //#region Halls
  private setHallDetailsFromFormHallIds(): void {
    const hallIdsCtrl = this.form.get('hallIds');
    if (!hallIdsCtrl) return;

    const hallIds: number[] = hallIdsCtrl.value || [];
    if (!hallIds.length) {
      this.attendance = [];
      this.totalCapacity = 0;
      return;
    }

    if (!this.halls?.length) {
      console.warn('Halls not loaded yet');
      return;
    }

    this.attendance = hallIds
      .map((id) => {
        const hall = this.halls.find((h) => h.id === id);
        if (!hall) {
          console.warn(`Hall with id ${id} not found`);
          return null;
        }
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

    if (Array.isArray(src.hallIds) && src.hallIds.length) {
      return src.hallIds.filter((x: any) => typeof x === 'number');
    }

    if (Array.isArray(src.halls) && src.halls.length) {
      return src.halls
        .map((h: any) => h?.fkHallId ?? h?.hallId ?? h?.id ?? null)
        .filter((id: any) => typeof id === 'number');
    }

    if (Array.isArray(src.internshipModificationHalls) && src.internshipModificationHalls.length) {
      return src.internshipModificationHalls
        .map((h: any) => h?.fkHallId ?? h?.hallId ?? h?.id ?? null)
        .filter((id: any) => typeof id === 'number');
    }

    return [];
  }

  handleHallOptions(options: Hall[]): void {
    this.halls = options;
    const hallIds: number[] = this.form.get('hallIds')?.value || [];

    if (hallIds.length && this.attendance.length === 0) {
      this.setHallDetailsFromFormHallIds();
    }
  }

  onHallSelected(selectedId: number): void {
    this.selectedHall = this.halls.find((m) => m.id === selectedId) ?? null;
    if (this.selectedHall) this.showHallRequired = false;
    const hallIdsCtrl = this.form.get('hallIds');
    const current: number[] = (hallIdsCtrl?.value as number[] | null) ?? [];

    if (current.length === 0 && this.attendance.length === 0 && this.selectedHall) {
      this.addHall();
    }
  }

  addHall(): void {
    const hallIdsCtrl = this.form.get('hallIds');
    if (!hallIdsCtrl) return;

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

  removeHall(row: { id: number }): void {
    const hallIdsCtrl = this.form.get('hallIds');
    if (!hallIdsCtrl) return;

    const current: number[] = (hallIdsCtrl.value as number[] | null) ?? [];
    hallIdsCtrl.setValue(current.filter((id) => id !== row.id));

    this.attendance = this.attendance.filter((x) => x.id !== row.id);
    this.recalculateTotalCapacity();
  }

  getCapacityPercent(): number {
    return Math.min((this.totalCapacity / 1000) * 100, 100);
  }

  private recalculateTotalCapacity(): void {
    this.totalCapacity = this.attendance.reduce((sum, item) => sum + (item.capacity || 0), 0);
  }
  //#endregion

  //#region Location Type
  onTypeGroupSelected(event: any): void {
    const selectedId = event.value as number;
    this.selectedTypeId = selectedId;

    const isInPermanent = this.permenantPlace.some((p: any) => p.id === selectedId);
    this.isPermenant = isInPermanent;

    this.form.patchValue({ fkLocationCategoryId: selectedId }, { emitEvent: false });
    // Don't unconditionally apply validators here — the parent component
    // controls validators based on the modifyLocation checkbox state.

    const selectedEnum = this.permenantPlace.find((p: any) => p.id === selectedId);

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
