import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TermsConditionsModalService } from '@shared/services/terms-conditions-modal.service';
import { RegionService } from '@core/services/lookups/region.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RequestActionLogsComponent } from "@features/pages/RequestActionLogs/request-action-logs/request-action-logs.component";
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-order-summary-step',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, RequestActionLogsComponent],
  templateUrl: './order-summary-step.component.html',
  styleUrl: './order-summary-step.component.scss',
})
export class OrderSummaryStepComponent implements OnInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  // Data from previous steps
  licenseType: any;
  eventDetails: any;
  eventOwner: any;
  eventVenue: any;

  // Lookup data
  cities: any[] = [];
  locations: any[] = [];

  // Loading states
  loadingCities = false;
  loadingLocations = false;

  financialAmount = SERVICE_FEES_ENUM.TRAINING_COURSE;
  isPendingCompletionOfRequirements: boolean = false;
  // Services
  private regionService = inject(RegionService);
  private informativeService = inject(InformativeService);
  private cdr = inject(ChangeDetectorRef);

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    private termsModalService: TermsConditionsModalService
  ) {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isPendingCompletionOfRequirements = path.includes('edit');
  }

  ngOnInit(): void {
    this.loadSummaryData();
    this.loadLookupData();
  }

  onShown(): void {
    // Reload data when step is shown
    this.loadSummaryData();

    // Add a small delay to ensure all data is loaded, then load lookups
    setTimeout(() => {
      this.loadLookupData();
    }, 100);
  }

  loadSummaryData(): void {
    // Get data from all previous steps
    this.licenseType = this.stepper?.valueOf('license-type') || {};
    this.eventDetails = this.stepper?.valueOf('event-details') || {};
    this.eventOwner = this.stepper?.valueOf('event-owner') || {};
    this.eventVenue = this.stepper?.valueOf('event-venue') || {};
  }

  loadLookupData(): void {
    // First, try to get lookup data from the event-venue step if it was already loaded
    this.tryGetLookupDataFromEventVenueStep();

    // Then load fresh data from services
    if (this.eventVenue?.fkRegionId) {
      this.loadingCities = true;

      this.regionService.getSubLookupByLookupId(this.eventVenue.fkRegionId).subscribe({
        next: (cities) => {
          this.cities = cities;
          this.loadingCities = false;
          this.cdr.detectChanges(); // Trigger change detection

          // Load locations if city is selected
          if (this.eventVenue?.fkCityId) {
            this.loadingLocations = true;

            this.informativeService.getCapabilitiesHeadquarters(this.eventVenue.fkCityId).subscribe({
              next: (locations) => {
                this.locations = locations;
                this.loadingLocations = false;
                this.cdr.detectChanges(); // Trigger change detection
              },
              error: (error) => {
                this.loadingLocations = false;
                this.cdr.detectChanges();
              }
            });
          }
        },
        error: (error) => {
          this.loadingCities = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  private tryGetLookupDataFromEventVenueStep(): void {
    // Try to access the event venue step component to get already loaded lookup data
    try {
      // This is a workaround to get data that might already be loaded in the event venue step
      const eventVenueStepData = this.stepper?.valueOf('event-venue');

      // If the event venue step has cached lookup data, we could potentially access it
      // For now, we'll rely on the service calls, but this is where we could optimize
    } catch (error) {
      // Could not get cached lookup data from event venue step
    }
  }

  getTotalAttendance(): number {
    const localAttendees = this.licenseType?.localAttendeesNumber || 0;
    const internationalAttendees = this.licenseType?.internationalAttendeesNumber || 0;
    return localAttendees + internationalAttendees;
  }

  formatDate(date: any): string {
    if (!date) return this.translate.instant('INTERNSHIP.ORDER_SUMMARY.NOT_SPECIFIED');

    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) {
        return this.translate.instant('INTERNSHIP.ORDER_SUMMARY.NOT_SPECIFIED');
      }
      return d.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch {
      return this.translate.instant('INTERNSHIP.ORDER_SUMMARY.NOT_SPECIFIED');
    }
  }

  getStartDate(): string {
    // Try multiple possible date field names from license-type step
    const possibleStartDates = [
      this.licenseType?.issueDateGregorian,
      this.licenseType?.issueDateHijri,
      this.licenseType?.startDate,
      this.licenseType?.issueDate
    ];

    // Find the first non-null date
    const startDate = possibleStartDates.find(date => date != null);

    return this.formatDate(startDate);
  }

  getEndDate(): string {
    // Try multiple possible date field names from license-type step
    const possibleEndDates = [
      this.licenseType?.dueDateGregorian,
      this.licenseType?.dueDateHijri,
      this.licenseType?.endDate,
      this.licenseType?.dueDate
    ];

    // Find the first non-null date
    const endDate = possibleEndDates.find(date => date != null);

    return this.formatDate(endDate);
  }
  langService = inject(LanguageService);
  getLocalizedArAndEn(item: any, baseProperty: string): any {
    return this.langService.getLocalizedArAndEn(item, baseProperty);
  }
  getCityName(): string {
    if (!this.eventVenue?.fkCityId) {
      return this.translate.instant('INTERNSHIP.ORDER_SUMMARY.NOT_SPECIFIED');
    }

    // Show loading state while cities are being loaded
    if (this.loadingCities) {
      return this.translate.instant('COMMON.LOADING') || 'Loading...';
    }

    // Find the city name from loaded cities data
    const cityId = this.eventVenue.fkCityId;
    const city = this.cities.find(c => c.id === cityId || c.id === Number(cityId) || c.value === cityId || c.value === Number(cityId));

    if (city) {
      const cityName = this.getLocalizedArAndEn(city, 'subLookup');
      if (cityName) {
        return cityName;
      }
    }

    // If no cities loaded yet, show loading
    if (this.cities.length === 0 && this.eventVenue?.fkRegionId) {
      return this.translate.instant('COMMON.LOADING') || 'Loading...';
    }

    // Enhanced fallback - try to find city in different ways

    // Try different property combinations
    const alternativeCity = this.cities.find(c =>
      String(c.id) === String(cityId) ||
      String(c.value) === String(cityId) ||
      String(c.key) === String(cityId)
    );

    if (alternativeCity) {
      const altCityName = this.getLocalizedArAndEn(alternativeCity, 'subLookup');
      if (altCityName) {
        return altCityName;
      }
    }

    // Fallback to ID if city not found in lookup
    return `City ID: ${cityId}`;
  }

  getLocationName(): string {
    if (!this.eventVenue?.fkLocationId) {
      return this.translate.instant('INTERNSHIP.ORDER_SUMMARY.NOT_SPECIFIED');
    }

    // Show loading state while locations are being loaded
    if (this.loadingLocations) {
      return this.translate.instant('COMMON.LOADING') || 'Loading...';
    }

    // Find the location name from loaded locations data
    const location = this.locations.find(l => l.id === this.eventVenue.fkLocationId);
    if (location) {
      const locationName = this.langService.getLocalizedArAndEn(location, 'name');
      if (locationName) {
        return locationName;
      }
    }

    // If no locations loaded yet, show loading
    if (this.locations.length === 0 && this.eventVenue?.fkCityId) {
      return this.translate.instant('COMMON.LOADING') || 'Loading...';
    }

    // Fallback to ID if location not found in lookup
    return `Location ID: ${this.eventVenue.fkLocationId}`;
  }

  openTermsAndConditions(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.termsModalService.openTermsModal().subscribe(result => {
      // Set form value directly to the modal result (true if accepted, false/undefined if cancelled)
      this.form.get('conditionsAndTermsApproval')?.setValue(!!result);
    });
  }

  // Debug method - can be called from template for testing
  refreshCityLookup(): void {
    this.loadLookupData();
  }

  // Debug method - can be called from template for testing
  logCurrentData(): void {
    }


}
