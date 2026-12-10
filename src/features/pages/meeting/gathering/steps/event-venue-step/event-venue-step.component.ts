import { Component, OnInit, inject, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { RegionService } from '@/services/lookups/region.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { EnumValueService } from '@/services/enum-value/enum-value.service';
import { MAIN_ENUM } from '@/enums/main-enum';
import { InformativeService } from '@/services/features/exhibition/informative-service';
import { LOOKUP_TYPE_ENUM } from '@/enums/lookup-type-enum';
import { EventVenueAreaValidator, EventVenueCapacityValidator } from '@shared/validators';
import { AlertService } from '@core/services/shared/alert.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { LanguageService } from '@/services/shared/language.service';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-event-venue-step',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    MultiSelectModule,
    TableModule,
    TranslateModule,
    ValidationMessagesComponent,
    GenericSelectComponent,
  ],
  templateUrl: './event-venue-step.component.html',
  styleUrl: './event-venue-step.component.scss',
})
export class EventVenueStepComponent implements OnInit, OnDestroy, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  // Services
  regionService = inject(RegionService);
  enumValueService = inject(EnumValueService);
  informativeService = inject(InformativeService);
  translate = inject(TranslateService);
  languageService = inject(LanguageService);
  alertService = inject(AlertService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);

  // Subscriptions
  private languageChangeSubscription?: Subscription;

  // Data arrays - will be loaded from backend
  groupedLocationCategories: any[] = [];
  permanentPlaces: any[] = [];
  regions: any[] = [];
  halls: any[] = [];
  locations: any[] = []; // Store locations data to access totalArea

  selectedHallId: number | null = null;
  selectedHalls: any[] = [];
  totalCapacity: number = 0;
  selectedLocationArea: number = 0; // Store the selected location's total area

  // Loading states
  loadingRegions = false;
  loadingHalls = false; // Prevent duplicate hall loading

  ngOnInit(): void {
    
    this.loadRegions();
    this.loadLocationCategories();
    
    // Initialize state from existing form values when navigating back
    this.initializeFromFormValues();
    
    // Set total attendees for capacity validation
    this.updateTotalAttendeesForValidation();

    // Setup language change listener
    this.setupLanguageChangeListener();
  }

  ngOnDestroy(): void {
    // Clear validator data when component is destroyed
    EventVenueAreaValidator.clearLocationData();
    EventVenueCapacityValidator.clearHallData();

    // Unsubscribe from language changes
    if (this.languageChangeSubscription) {
      this.languageChangeSubscription.unsubscribe();
    }
  }

  // Methods for GenaricSelectComponent integration - using same methods as informative
  getCitiesByRegion = (regionId: number) => {
    return this.regionService.getSubLookupByLookupId(regionId);
  };

  getLocationsForCity = (cityId: number) => {
    return this.informativeService.getCapabilitiesHeadquarters(cityId);
  };

  getHallsForLocation = (locationId: number) => {
    return this.informativeService.getHalls(locationId);
  };

  // Event handlers for GenaricSelectComponent
  onRegionSelected(_regionId: any) {
    // Reset dependent fields
    this.form.patchValue({
      fkCityId: null,
      fkLocationId: null,
      hallIds: []
    });
    this.selectedHalls = [];
    this.totalCapacity = 0;
    this.selectedLocationArea = 0; // Reset location area when region changes
  }

  onCitySelected(_cityId: any) {
    // Reset dependent fields
    this.form.patchValue({
      fkLocationId: null,
      hallIds: []
    });
    this.selectedHalls = [];
    this.totalCapacity = 0;
    this.selectedLocationArea = 0; // Reset location area when city changes
  }

  onLocationSelected(locationId: any) {
    // Reset halls only if this is a new selection (not restoration)
    const currentHallIds = this.form.get('hallIds')?.value;
    if (!currentHallIds || currentHallIds.length === 0) {
      this.form.patchValue({
        hallIds: []
      });
      this.selectedHalls = [];
      this.totalCapacity = 0;
    }
    
    // Update selected location area
    this.updateLocationArea(locationId);
    
    // Load halls for the selected location (only if not already loading)
    if (locationId && !this.loadingHalls) {
      this.loadHallsForLocation(locationId);
    }
  }

  onCitiesLoaded(_cities: any[]) {
    // GenaricSelectComponent handles the data internally, no need to map
  }

  onLocationsLoaded(locations: any[]) {
    // Store locations data to access totalArea when location is selected
    this.locations = locations;
    
    // Update location area if a location is already selected (when navigating back)
    const selectedLocationId = this.form.get('fkLocationId')?.value;
    if (selectedLocationId) {
      this.updateLocationArea(selectedLocationId);
      
      // Only load halls if we have hall IDs to restore and halls aren't already loading
      const hallIds = this.form.get('hallIds')?.value;
      if (hallIds && Array.isArray(hallIds) && hallIds.length > 0 && !this.loadingHalls) {
        this.loadHallsForLocation(selectedLocationId);
      }
    }
  }

  onHallsLoaded(halls: any[]) {

    this.halls = halls.map((hall: any) => ({
      id: hall.id,
      name: this.getLocalizedName(hall),
      nameAr: hall.nameAr,
      nameEn: hall.nameEn,
      capacity: hall.capacity || 0
    }));
    
    // Register hall capacities with validator
    this.registerHallCapacities();
  }

  // Form is built by the Gathering model and passed from stepper
  // No need to build form here - it comes from gathering.buildEventVenueForm()

  onShown(): void {
    setTimeout(() => {
      const firstSelect = document.querySelector('p-select') as HTMLElement;
      firstSelect?.focus();
    }, 100);
  }

  /**
   * Load regions from backend - using same method as informative component
   */
  loadRegions() {
    this.loadingRegions = true;

    
    this.regionService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION).subscribe({
      next: (regions) => {

        
        // Keep original structure for GenaricSelectComponent
        this.regions = regions;
        

        this.loadingRegions = false;
      },
      error: () => {
        this.loadingRegions = false;
        // No fallback data - keep regions empty on error
        this.regions = [];
      }
    });
  }

  /**
   * Load location categories from backend - only permanent places
   */
  loadLocationCategories() {
    // Load only permanent places
    this.enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT).subscribe({
      next: (permanentPlaces) => {
        this.permanentPlaces = permanentPlaces;
        this.groupLocationCategories();
      },
      error: () => {
        this.permanentPlaces = [];
      }
    });
  }

  /**
   * Group location categories for dropdown display - only permanent places
   */
  groupLocationCategories() {
    this.groupedLocationCategories = this.permanentPlaces.map((place: any) => ({
      label: this.getLocalizedName(place),
      value: place.id
    }));
  }

  /**
   * Get localized name based on current language
   */
  private getLocalizedName(item: any): string {
    if (!item) return '';
    return this.languageService.getLocalizedValueDynamic(item, 'name');
  }

  /**
   * Handle location category selection
   */
  onLocationCategorySelected(event: any) {
    // Reset dependent fields when category changes
    this.form.patchValue({
      fkRegionId: null,
      fkCityId: null,
      fkLocationId: null,
      hallIds: []
    });
    this.selectedHalls = [];
    this.totalCapacity = 0;
    this.selectedLocationArea = 0; // Reset location area when category changes
  }



  /**
   * Load halls for selected location from backend
   */
  loadHallsForLocation(locationId: number) {
    // Prevent duplicate calls
    if (this.loadingHalls) {
      return;
    }

    this.loadingHalls = true;
    
    this.informativeService.getHalls(locationId).subscribe({
      next: (halls) => {
        // Map API response to expected format
        this.halls = halls.map((hall: any) => ({
          id: hall.id,
          name: this.getLocalizedName(hall),
          nameAr: hall.nameAr,
          nameEn: hall.nameEn,
          capacity: hall.capacity || 0
        }));
        // Register hall capacities with validator
        this.registerHallCapacities();
        
        // Restore selected halls from form values after halls are loaded
        this.restoreSelectedHalls();
        
        this.loadingHalls = false;
      },
      error: () => {
        this.halls = [];
        this.loadingHalls = false;
      }
    });
  }

  get selectedHallCapacity(): number {
    if (!this.selectedHallId) return 0;
    const hall = this.halls.find((h) => h.id === this.selectedHallId);
    return hall?.capacity || 0;
  }

  /**
   * Get total attendees from license-type step (local + international)
   */
  get totalAttendees(): number {
    try {
      const licenseTypeData = this.stepper?.valueOf<{
        localAttendeesNumber: number;
        internationalAttendeesNumber: number;
      }>('license-type');
      
      const local = licenseTypeData?.localAttendeesNumber || 0;
      const international = licenseTypeData?.internationalAttendeesNumber || 0;
      const total = local + international;
      
      return total;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Get remaining capacity (total attendees - covered capacity)
   */
  get remainingCapacity(): number {
    return Math.max(0, this.totalAttendees - this.totalCapacity);
  }

  /**
   * Get coverage percentage for progress bar
   */
  get coveragePercentage(): number {
    if (this.totalAttendees === 0) return 0;
    return Math.min(100, (this.totalCapacity / this.totalAttendees) * 100);
  }



  addHall() {
    if (!this.selectedHallId) return;

    const hall = this.halls.find((h) => h.id === this.selectedHallId);
    if (!hall) return;

    // Check if hall is already added
    if (this.selectedHalls.find((h) => h.id === hall.id)) {
      const dialogRef = this.dialog.open(GenericModalAlertComponent, {
        width: '100%',
        maxWidth: '400px',
        disableClose: true,
        data: {
          title: 'GATHERING.EVENT_VENUE.VALIDATION.SORRY_CANNOT_COMPLETE',
          message: 'GATHERING.EVENT_VENUE.VALIDATION.HALL_ALREADY_ADDED_MESSAGE'
        }
      });

      dialogRef.afterClosed().subscribe(() => {
        // Reset selection
        this.selectedHallId = null;
      });
      return;
    }

    // Complex validation 1: Check if capacity is already covered
    const currentCapacity = this.totalCapacity;
    const totalAttendees = this.totalAttendees;
    
    if (currentCapacity >= totalAttendees && totalAttendees > 0) {
      // Show single-button warning modal (same pattern as regions-halls mismatch)
      const dialogRef = this.dialog.open(GenericModalAlertComponent, {
        width: '100%',
        maxWidth: '400px',
        disableClose: true,
        data: {
          title: 'GATHERING.EVENT_VENUE.VALIDATION.SORRY_CANNOT_COMPLETE',
          message: 'GATHERING.EVENT_VENUE.VALIDATION.CAPACITY_ALREADY_COVERED_MESSAGE'
        }
      });

      dialogRef.afterClosed().subscribe(() => {
        // User acknowledged the warning, do not add the hall
        // Reset selection
        this.selectedHallId = null;
      });
      return;
    }

    // Proceed with adding hall if no warnings
    this.proceedWithAddingHall(hall);
  }

  private proceedWithAddingHall(hall: any) {
    // Add hall to selected halls
    this.selectedHalls.push({
      id: hall.id,
      name: hall.name,
      capacity: hall.capacity,
    });

    // Update total capacity
    this.totalCapacity += hall.capacity;

    // Update form value
    const hallIds = this.selectedHalls.map((h) => h.id);
    this.form.patchValue({ hallIds });

    // Complex validation 2: Check if numberRegions matches halls count
    this.validateRegionsHallsMatch(() => {
      // Reset selection only if validation passes or user confirms
      this.selectedHallId = null;
    });
  }

  removeHall(index: number) {
    const hall = this.selectedHalls[index];
    this.totalCapacity -= hall.capacity;
    this.selectedHalls.splice(index, 1);

    // Update form value
    const hallIds = this.selectedHalls.map((h) => h.id);
    this.form.patchValue({ hallIds });

    // Validate regions-halls match after removal
    this.validateRegionsHallsMatch();
  }

  // No beforeNext method needed - all validation is handled by the form validators

  /**
   * Validate that numberRegions matches selected halls count
   */
  private validateRegionsHallsMatch(onSuccess?: () => void): void {
    const numberRegions = this.form.get('numberRegions')?.value;
    const hallsCount = this.selectedHalls.length;

    // Only validate if both values are present
    if (numberRegions && hallsCount > 0) {
      const regionsCount = Number(numberRegions);
      
      if (!isNaN(regionsCount) && regionsCount !== hallsCount) {
        // Show blocking error dialog with single OK button - following workshop pattern
        const dialogRef = this.dialog.open(GenericModalAlertComponent, {
          width: '100%',
          maxWidth: '400px',
          disableClose: true,
          data: {
            title: 'GATHERING.EVENT_VENUE.VALIDATION.SORRY_CANNOT_COMPLETE',
            message: 'GATHERING.EVENT_VENUE.VALIDATION.REGIONS_HALLS_MISMATCH_MESSAGE'
          }
        });

        dialogRef.afterClosed().subscribe(() => {
          // User acknowledged the error, revert the action
          // Remove the last added hall since the validation failed
          if (this.selectedHalls.length > 0) {
            const lastHall = this.selectedHalls[this.selectedHalls.length - 1];
            this.totalCapacity -= lastHall.capacity;
            this.selectedHalls.splice(this.selectedHalls.length - 1, 1);
            
            // Update form value
            const hallIds = this.selectedHalls.map((h) => h.id);
            this.form.patchValue({ hallIds });
          }
          
          // Reset selection
          this.selectedHallId = null;
        });
        return;
      }
    }
    
    // If validation passes, call success callback
    if (onSuccess) {
      onSuccess();
    }
  }

  /**
   * Validate when numberRegions field changes
   */
  onNumberRegionsChange(): void {
    // Add a small delay to allow the form to update
    setTimeout(() => {
      this.validateRegionsHallsMatch();
    }, 100);
  }

  /**
   * Initialize component state from existing form values when navigating back
   */
  private initializeFromFormValues(): void {
    // Initialize selected halls if they exist
    const hallIds = this.form.get('hallIds')?.value;
    if (hallIds && Array.isArray(hallIds) && hallIds.length > 0) {
      // We'll restore the halls after they're loaded from the location
    } else {
      }
    
    // Check if location is already selected
    const locationId = this.form.get('fkLocationId')?.value;
    if (locationId) {
      // Only load halls if not already loading (prevent duplicate calls during initialization)
      if (!this.loadingHalls) {
        setTimeout(() => {
          this.loadHallsForLocation(locationId);
        }, 500); // Small delay to ensure locations are loaded first
      }
    }
    
    // Set up form value change listeners to maintain state
    this.setupFormValueChangeListeners();
  }

  /**
   * Set up listeners for form value changes to maintain component state
   */
  private setupFormValueChangeListeners(): void {
    // Listen to location changes to update area and restore halls
    this.form.get('fkLocationId')?.valueChanges.subscribe(locationId => {
      if (locationId) {
        // Update location area
        this.updateLocationArea(locationId);
        
        // Load halls and restore selected halls if they exist (only if not already loading)
        if (!this.loadingHalls) {
          this.loadHallsForLocation(locationId);
        }
      }
    });
  }

  /**
   * Update total attendees count for capacity validation
   */
  private updateTotalAttendeesForValidation(): void {
    const totalAttendees = this.totalAttendees;
    if (totalAttendees > 0) {
      EventVenueCapacityValidator.setTotalAttendees(totalAttendees);
    }
  }

  /**
   * Register hall capacities with the validator when halls are loaded
   */
  private registerHallCapacities(): void {
    if (this.halls.length > 0) {
      this.halls.forEach(hall => {
        EventVenueCapacityValidator.setHallCapacity(hall.id, hall.capacity);
      });
    }
  }

  /**
   * Update location area based on selected location and register with validator
   */
  private updateLocationArea(locationId: number): void {
    if (this.locations.length > 0) {
      const selectedLocation = this.locations.find(loc => loc.id === locationId);
      this.selectedLocationArea = selectedLocation?.totalArea || 0;
      // Register location area with validator
      if (this.selectedLocationArea > 0) {
        EventVenueAreaValidator.setLocationArea(locationId, this.selectedLocationArea);
      }
    }
  }

  /**
   * Restore selected halls from form values after halls are loaded
   */
  private restoreSelectedHalls(): void {
    const hallIds = this.form.get('hallIds')?.value;
    
    if (hallIds && Array.isArray(hallIds) && hallIds.length > 0 && this.halls.length > 0) {
      // Create a new array to ensure change detection works
      const restoredHalls: any[] = [];
      let restoredCapacity = 0;
      
      hallIds.forEach(hallId => {
        const hall = this.halls.find(h => h.id === hallId);
        if (hall) {
          restoredHalls.push({
            id: hall.id,
            name: hall.name,
            capacity: hall.capacity,
          });
          restoredCapacity += hall.capacity;
        }
      });
      
      // Assign new array reference to trigger change detection
      this.selectedHalls = restoredHalls;
      this.totalCapacity = restoredCapacity;
      
      // Force change detection to update the UI
      this.cdr.detectChanges();
    }
  }

  /**
   * Setup language change listener to handle language switching
   */
  private setupLanguageChangeListener(): void {
    this.languageChangeSubscription = this.languageService.languageChanged$.subscribe(() => {
      // Use setTimeout to ensure the language change is processed
      setTimeout(() => {
        this.handleLanguageChange();
      }, 0);
    });
  }

  /**
   * Handle language change by reloading data while preserving selections
   */
  private handleLanguageChange(): void {
    // Store current form values
    const currentValues = {
      fkLocationCategoryId: this.form.get('fkLocationCategoryId')?.value,
      fkRegionId: this.form.get('fkRegionId')?.value,
      fkCityId: this.form.get('fkCityId')?.value,
      fkLocationId: this.form.get('fkLocationId')?.value,
      hallIds: this.form.get('hallIds')?.value
    };

    // Reload location categories if one is selected
    if (currentValues.fkLocationCategoryId) {
      this.reloadLocationCategories(currentValues.fkLocationCategoryId);
    }

    // Reload regions if one is selected
    if (currentValues.fkRegionId) {
      this.reloadRegions(currentValues.fkRegionId);
    }

    // Reload dependent data if selections exist
    if (currentValues.fkCityId && currentValues.fkRegionId) {
      // Cities will be reloaded by GenaricSelectComponent when region data is updated
      setTimeout(() => {
        if (currentValues.fkLocationId && currentValues.fkCityId) {
          // Locations will be reloaded by GenaricSelectComponent when city data is updated
          setTimeout(() => {
            if (currentValues.hallIds && Array.isArray(currentValues.hallIds) && currentValues.hallIds.length > 0) {
              // Reload halls for the selected location
              this.reloadHallsForLanguageChange(currentValues.fkLocationId, currentValues.hallIds);
            }
          }, 100);
        }
      }, 100);
    }
  }

  /**
   * Reload location categories with language change
   */
  private reloadLocationCategories(selectedCategoryId: number): void {
    this.enumValueService.getEnumValuesByFkEnumMain(MAIN_ENUM.PERMENANT).subscribe({
      next: (permanentPlaces) => {
        this.permanentPlaces = permanentPlaces;
        this.groupLocationCategories();
        
        // Restore the selected value
        setTimeout(() => {
          this.form.patchValue({ fkLocationCategoryId: selectedCategoryId }, { emitEvent: false });
        }, 0);
      },
      error: () => {
        // Keep existing data on error
      }
    });
  }

  /**
   * Reload regions with language change
   */
  private reloadRegions(selectedRegionId: number): void {
    this.regionService.getLookupTypeId(LOOKUP_TYPE_ENUM.REGION).subscribe({
      next: (regions) => {
        this.regions = regions;
        
        // Restore the selected value
        setTimeout(() => {
          this.form.patchValue({ fkRegionId: selectedRegionId }, { emitEvent: false });
        }, 0);
      },
      error: () => {
        // Keep existing data on error
      }
    });
  }

  /**
   * Reload halls for language change while preserving selected halls
   */
  private reloadHallsForLanguageChange(locationId: number, selectedHallIds: number[]): void {
    if (this.loadingHalls) {
      return;
    }

    this.loadingHalls = true;
    
    this.informativeService.getHalls(locationId).subscribe({
      next: (halls) => {
        // Map API response to expected format with updated language
        this.halls = halls.map((hall: any) => ({
          id: hall.id,
          name: this.getLocalizedName(hall),
          nameAr: hall.nameAr,
          nameEn: hall.nameEn,
          capacity: hall.capacity || 0
        }));

        // Register hall capacities with validator
        this.registerHallCapacities();
        
        // Restore selected halls with updated language
        this.restoreSelectedHallsAfterLanguageChange(selectedHallIds);
        
        this.loadingHalls = false;
      },
      error: () => {
        this.loadingHalls = false;
        // Keep existing halls on error
      }
    });
  }

  /**
   * Restore selected halls after language change with updated names
   */
  private restoreSelectedHallsAfterLanguageChange(selectedHallIds: number[]): void {
    if (selectedHallIds && Array.isArray(selectedHallIds) && selectedHallIds.length > 0 && this.halls.length > 0) {
      // Create a new array with updated language names
      const restoredHalls: any[] = [];
      let restoredCapacity = 0;
      
      selectedHallIds.forEach(hallId => {
        const hall = this.halls.find(h => h.id === hallId);
        if (hall) {
          restoredHalls.push({
            id: hall.id,
            name: this.getLocalizedName(hall), // This will have the updated language
            capacity: hall.capacity,
          });
          restoredCapacity += hall.capacity;
        }
      });
      
      // Update the selected halls with new language
      this.selectedHalls = restoredHalls;
      this.totalCapacity = restoredCapacity;
      
      // Restore form value
      this.form.patchValue({ hallIds: selectedHallIds }, { emitEvent: false });
      
      // Force change detection to update the UI
      this.cdr.detectChanges();
    }
  }
}
