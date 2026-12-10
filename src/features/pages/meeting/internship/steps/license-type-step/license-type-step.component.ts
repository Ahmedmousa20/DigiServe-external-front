import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { convertDate } from '@core/utils/general-helper';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { GroupService } from '@core/services/group/group.service';
import { Group } from '@shared/models/features/group/group';
import { CategoryService } from '@core/services/category/category.service';
import { Category } from '@shared/models/features/category/category';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { applyValidatorsIf } from '@shared/validators/conditional-validators';
import { ACTIVE_PARTICIPANT_ID_ENUM } from '../../../../../../core/enums/active-participant-enum';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { SelectedItemsChipsComponent } from '@shared/components/form-controls/selected-items-chips/selected-items-chips.component';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { InternshipLookupDataService } from '@core/services/internship/internship-lookup-data.service';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { INTURNSHIP_TYPE_ENUM } from '@core/enums/internship-type';
import { RequestActionLogsComponent } from "@features/pages/RequestActionLogs/request-action-logs/request-action-logs.component";
import { ActivatedRoute } from '@angular/router';
import { TimePickerComponent } from '@shared/components/shared-components/time-picker/time-picker.component';
@Component({
  selector: 'app-license-type-step',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    TranslateModule,
    FileUploadComponent,
    SelectedItemsChipsComponent,
    RequestActionLogsComponent,
    TimePickerComponent
  ],
  templateUrl: './license-type-step.component.html',
  styleUrl: './license-type-step.component.scss',
})
export class LicenseTypeStepComponent implements OnInit, OnDestroy, AfterViewInit, FormWizardStepComponent {
  form!: FormGroup;
  stepper!: StepperApi;

  economicSections: EconomicSection[] = [];
  groups: Group[] = [];
  categories: Category[] = [];
  audienceTypes: LookupTypeModel[] = [];
  internshipTypes: LookupTypeModel[] = [];
  participatingEntities: LookupTypeModel[] = [];
  mediaCoverageLevels: LookupTypeModel[] = [];
  mediaCoverageOptions: any[] = [];
  selectedMediaCoverage: any[] = [];
  intenrshipTypeEnum = INTURNSHIP_TYPE_ENUM;
  attendance: any[] = [];

  // Date restrictions - only allow dates starting from 7 days after today
  minDate: Date;
  minEndDate!: Date;
  maxEndDate!: Date;
  dateSettings = {
    minDate: 7, // Show only dates 7 days from now for both start and end date
    maxDate: 7, // Max date will be added to current selected start date for end date
  };

  // Subscription for conditional validation
  private participantValidationSubscription?: Subscription;
  private sectionChangeSubscription?: Subscription;
  private groupChangeSubscription?: Subscription;
  private languageChangeSubscription?: Subscription;
  isPendingCompletionOfRequirements: boolean = false;

  get totalAttendees(): number {
    const local = this.form.get('localAttendeesNumber')?.value || 0;
    const international = this.form.get('internationalAttendeesNumber')?.value || 0;
    return local + international;
  }

  constructor(
    private economicSectionService: EconomicSectionService,
    private groupService: GroupService,
    private categoryService: CategoryService,
    private lookupService: RegionService,
    private lookupDataService: InternshipLookupDataService,
    private dialog: MatDialog,
    private route: ActivatedRoute,
    public languageService: LanguageService
  ) {
    // Set minimum date to 7 days from today
    this.minDate = new Date();
    this.minDate.setDate(this.minDate.getDate() + this.dateSettings.minDate);

    // Initialize end date constraints
    this.minEndDate = new Date(this.minDate);
    this.maxEndDate = new Date(this.minDate);
    this.maxEndDate.setDate(this.maxEndDate.getDate() + this.dateSettings.maxDate);
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isPendingCompletionOfRequirements = path.includes('edit');
  }

  ngOnInit() {
    this.attendance = [{}];
    this.form
      .get('fkInternshipTypeId')
      ?.valueChanges
      .subscribe(value => this.handleInternshipTypeChange(value));
    // Try to get lookup data from service first
    const lookupData = this.lookupDataService.getLookupData();
    if (lookupData) {
      this.economicSections = lookupData.economicSections || [];
      // Don't use cached groups - they will be loaded dynamically based on section selection
      this.groups = [];
      // Don't use cached categories - they will be loaded dynamically based on group selection
      this.categories = [];
      this.audienceTypes = lookupData.audienceTypes || [];
      this.internshipTypes = this.mapInternshipTypes(
        lookupData.internshipType || []
      );
      this.participatingEntities = lookupData.participatingEntities || [];
      this.mediaCoverageLevels = lookupData.mediaCoverageLevels || [];
      this.updateMediaCoverageOptions();
    } else {
      // Fallback to individual loading
      this.loadEconomicSections();
      // Don't load all groups initially - they will be loaded based on section selection
      this.groups = [];
      // Don't load all categories initially - they will be loaded based on group selection
      this.categories = [];
      this.loadAudienceTypes();
      this.loadInternshipTypes();
      this.loadParticipatingEntities();
      this.loadMediaCoverageLevels();
    }

    // Set up economic section change listener for groups
    // Use setTimeout to ensure form is fully initialized
    setTimeout(() => {
      this.setupEconomicSectionListener();
      this.setupGroupListener();
    }, 0);

    // Ensure date fields are properly initialized as Date objects
    this.initializeDateFields();

    // Subscribe to Gregorian date changes to update Hijri equivalents
    this.form.get('issueDateGregorian')?.valueChanges.subscribe((date) => {
      if (date) {
        const hijriDate = convertDate(date, 'g', 'h');
        // Update the model field
        this.form.get('issueDateHijri')?.setValue(hijriDate, { emitEvent: false });

        // Update end date constraints based on selected start date
        this.updateEndDateConstraints(date);
      } else {
        this.form.get('issueDateHijri')?.setValue('', { emitEvent: false });
        // Reset end date constraints to default
        this.resetEndDateConstraints();
      }
    });

    this.form.get('dueDateGregorian')?.valueChanges.subscribe((date) => {
      if (date) {
        const hijriDate = convertDate(date, 'g', 'h');
        // Update the model field
        this.form.get('dueDateHijri')?.setValue(hijriDate, { emitEvent: false });
      } else {
        this.form.get('dueDateHijri')?.setValue('', { emitEvent: false });
      }
    });

    // Initialize Hijri dates if Gregorian dates already exist
    const startDate = this.form.get('issueDateGregorian')?.value;
    const endDate = this.form.get('dueDateGregorian')?.value;
    if (startDate) {
      const hijriDate = convertDate(startDate, 'g', 'h');
      this.form.get('issueDateHijri')?.setValue(hijriDate, { emitEvent: false });
      // Update end date constraints based on existing start date
      this.updateEndDateConstraints(startDate);
    }
    if (endDate) {
      const hijriDate = convertDate(endDate, 'g', 'h');
      this.form.get('dueDateHijri')?.setValue(hijriDate, { emitEvent: false });
    }

    // Set up conditional validation for activeParticipantName
    this.setupConditionalValidation();

    // Subscribe to language changes
    this.setupLanguageChangeListener();
  }

  private mapInternshipTypes(data: any[]): any[] {
    if (!data?.length) return [];
    return data.map(x => ({
      ...x,
      displayName: this.getLocalizedLookup(x)
    }));
  }

  private handleInternshipTypeChange(internshipTypeId: number): void {
  const attachmentCtrl = this.form.get('organizationTechnicalVocationalInternshipDocId');

  if (!attachmentCtrl) {
    return;
  }

  if (internshipTypeId === INTURNSHIP_TYPE_ENUM.INTURNSHIP_INCLUDING_INSTRUCTOR_AND_ATTENDANCE_CERTIFICATES) {
    attachmentCtrl.setValidators([Validators.required]);
    // accreditationCtrl.setValidators([Validators.required]);
  } else {
    attachmentCtrl.clearValidators();

    // Clear values when fields are hidden
    attachmentCtrl.setValue(null);
  }

  attachmentCtrl.updateValueAndValidity();
}

  ngAfterViewInit() {
    // Set up economic section and group change listeners after view is initialized
    // This ensures the form is fully ready
    this.setupEconomicSectionListener();
    this.setupGroupListener();
  }

  /**
   * Update end date constraints based on selected start date
   * @param startDate - The selected start date
   */
  private updateEndDateConstraints(startDate: Date): void {
    // Set minimum end date to the start date
    this.minEndDate = new Date(startDate);

    // Set maximum end date to start date + maxDate setting
    this.maxEndDate = new Date(startDate);
    this.maxEndDate.setDate(this.maxEndDate.getDate() + this.dateSettings.maxDate);

    // Clear end date if it's outside the new constraints
    const currentEndDate = this.form.get('dueDateGregorian')?.value;
    if (currentEndDate) {
      const endDate = new Date(currentEndDate);
      if (endDate < this.minEndDate || endDate > this.maxEndDate) {
        this.form.get('dueDateGregorian')?.setValue(null, { emitEvent: false });
        this.form.get('dueDateHijri')?.setValue('', { emitEvent: false });
      }
    }
  }

  /**
   * Reset end date constraints to default values
   */
  private resetEndDateConstraints(): void {
    this.minEndDate = new Date(this.minDate);
    this.maxEndDate = new Date(this.minDate);
    this.maxEndDate.setDate(this.maxEndDate.getDate() + this.dateSettings.maxDate);

  }

  /**
   * Ensure date fields are properly initialized as Date objects
   */
  private initializeDateFields(): void {
    const dateFields = ['issueDateGregorian', 'dueDateGregorian'];

    dateFields.forEach((fieldName) => {
      const control = this.form.get(fieldName);
      if (control && control.value && !(control.value instanceof Date)) {
        const dateValue = new Date(control.value);
        if (!isNaN(dateValue.getTime())) {
          control.setValue(dateValue, { emitEvent: false });
        }
      }
    });
  }

  ngOnDestroy(): void {
    // Clean up subscriptions
    if (this.participantValidationSubscription) {
      this.participantValidationSubscription.unsubscribe();
    }
    if (this.sectionChangeSubscription) {
      this.sectionChangeSubscription.unsubscribe();
    }
    if (this.groupChangeSubscription) {
      this.groupChangeSubscription.unsubscribe();
    }
    if (this.languageChangeSubscription) {
      this.languageChangeSubscription.unsubscribe();
    }
  }

  /**
   * Sets up listener for language changes to trigger UI updates
   */
  private setupLanguageChangeListener(): void {
    this.languageChangeSubscription = this.languageService.languageChanged$.subscribe(() => {
      // Force change detection when language changes
      // This will update the display of all select options
      setTimeout(() => {
        // Store current selected values before reloading
        const selectedSectionId = this.form.get('fkEconomicSectionId')?.value;
        const selectedGroupId = this.form.get('fkGroupId')?.value;
        const selectedCategoryId = this.form.get('fkCategoryId')?.value;

        // Reload groups if a section is selected to get updated language data
        if (selectedSectionId) {
          this.loadGroupsBySectionId(selectedSectionId, selectedGroupId);
        }

        // Reload categories if a group is selected to get updated language data
        if (selectedGroupId) {
          this.loadCategoriesByGroupId(selectedGroupId, selectedCategoryId);
        }

        // Update media coverage options with new language
        this.updateMediaCoverageOptions();
      }, 0);
    });
  }

  /**
   * Gets the localized name based on current language
   * @param item - The item with name and nameAr properties
   * @returns The appropriate name field based on current language
   */
  getLocalizedName(item: any): string {
    if (!item) return '';
    const isEnglish = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish ? (item.name || item.nameEn || item.nameAr) : (item.nameAr || item.name || item.nameEn);
  }

  /**
   * Gets the localized lookup value based on current language
   * @param item - The item with lookupEn and lookupAr properties
   * @returns The appropriate lookup field based on current language
   */
  getLocalizedLookup(item: any): string {
    if (!item) return '';
    const isEnglish = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish ? (item.lookupEn || item.lookupAr) : (item.lookupAr || item.lookupEn);
  }

  /**
   * Gets the current display property for chips component based on language
   */
  get currentDisplayProperty(): string {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH ? 'lookupEn' : 'lookupAr';
  }

  /**
   * Sets up conditional validation for activeParticipantName
   * Makes it required when fkActiveParticipantId = 37 (Other)
   */
  private setupConditionalValidation(): void {
    const participantIdControl = this.form.get('fkActiveParticipantId');
    const participantNameControl = this.form.get('activeParticipantName');

    if (!participantIdControl || !participantNameControl) {
      return;
    }

    // Apply initial validation
    this.applyParticipantNameValidation();

    // Listen for changes and reapply validation
    this.participantValidationSubscription = participantIdControl.valueChanges.subscribe(() => {
      this.applyParticipantNameValidation();
    });
  }

  /**
   * Applies or removes required validation based on current selection
   */
  private applyParticipantNameValidation(): void {
    const participantIdControl = this.form.get('fkActiveParticipantId');
    const participantNameControl = this.form.get('activeParticipantName');

    if (!participantIdControl || !participantNameControl) return;

    const selectedId = participantIdControl.value;
    const isOtherSelected = selectedId === ACTIVE_PARTICIPANT_ID_ENUM.OTHER;

    if (isOtherSelected) {
      // Enable the field and apply required validation
      participantNameControl.enable({ emitEvent: false });
      applyValidatorsIf(
        participantNameControl,
        true,
        [Validators.required, Validators.maxLength(250)],
        { emitEvent: false }
      );
    } else {
      // Disable the field, clear its value, and remove required validation
      participantNameControl.setValue('', { emitEvent: false });
      participantNameControl.disable({ emitEvent: false });
      applyValidatorsIf(participantNameControl, false, [], {
        falseValidators: [Validators.maxLength(250)],
        emitEvent: false,
      });
    }
  }

  loadEconomicSections() {
    this.economicSectionService.getAll().subscribe({
      next: (sections) => {
        this.economicSections = Array.isArray(sections) ? sections : [];
      },
      error: (error) => {
        this.economicSections = [];
      },
    });
  }

  /**
   * Sets up listener for economic section changes to load related groups
   */
  private setupEconomicSectionListener(): void {
    // Prevent multiple setups
    if (this.sectionChangeSubscription) {
      return;
    }

    if (!this.form) {
      return;
    }

    const sectionControl = this.form.get('fkEconomicSectionId');
    if (!sectionControl) {
      return;
    }

    // Load groups for initially selected section (if any)
    const initialSectionId = sectionControl.value;
    if (initialSectionId) {
      // Also preserve initially selected group if any
      const initialGroupId = this.form.get('fkGroupId')?.value;
      this.loadGroupsBySectionId(initialSectionId, initialGroupId);
    } else {
    }

    // Listen for section changes with distinctUntilChanged to prevent duplicate calls
    this.sectionChangeSubscription = sectionControl.valueChanges.pipe(
      distinctUntilChanged() // Prevent duplicate calls for the same value
    ).subscribe((sectionId: number) => {
      if (sectionId) {
        this.loadGroupsBySectionId(sectionId);
        // Clear group selection when section changes
        this.form.get('fkGroupId')?.setValue(null, { emitEvent: false });
      } else {
        // Clear groups when no section is selected
        this.groups = [];
        this.form.get('fkGroupId')?.setValue(null, { emitEvent: false });
      }
    });
  }

  /**
   * Loads groups filtered by economic section ID
   * @param sectionId - The economic section ID to filter groups by
   * @param preserveSelectedGroupId - Optional group ID to preserve after loading
   */
  private loadGroupsBySectionId(sectionId: number, preserveSelectedGroupId?: number): void {
    this.groupService.getGroupingBySectionId(sectionId).subscribe({
      next: (groups) => {
        this.groups = Array.isArray(groups) ? groups : [];
        // Log first group to check structure
        if (this.groups.length > 0) {
        }

        // Preserve the selected group if it exists in the new data
        if (preserveSelectedGroupId && this.groups.some(g => g.id === preserveSelectedGroupId)) {
          this.form.get('fkGroupId')?.setValue(preserveSelectedGroupId, { emitEvent: false });
        }

        // Force change detection to update the UI
        setTimeout(() => {
        }, 0);
      },
      error: (error) => {
        this.groups = [];
      },
    });
  }

  /**
   * Sets up listener for group changes to load related categories
   */
  private setupGroupListener(): void {
    // Prevent multiple setups
    if (this.groupChangeSubscription) {
      return;
    }

    if (!this.form) {
      return;
    }

    const groupControl = this.form.get('fkGroupId');
    if (!groupControl) {
      return;
    }

    // Load categories for initially selected group (if any)
    const initialGroupId = groupControl.value;
    if (initialGroupId) {
      // Also preserve initially selected category if any
      const initialCategoryId = this.form.get('fkCategoryId')?.value;
      this.loadCategoriesByGroupId(initialGroupId, initialCategoryId);
    } else {
    }

    // Listen for group changes with distinctUntilChanged to prevent duplicate calls
    this.groupChangeSubscription = groupControl.valueChanges.pipe(
      distinctUntilChanged() // Prevent duplicate calls for the same value
    ).subscribe((groupId: number) => {
      if (groupId) {
        this.loadCategoriesByGroupId(groupId);
        // Clear category selection when group changes
        this.form.get('fkCategoryId')?.setValue(null, { emitEvent: false });
      } else {
        // Clear categories when no group is selected
        this.categories = [];
        this.form.get('fkCategoryId')?.setValue(null, { emitEvent: false });
      }
    });
  }

  /**
   * Loads categories filtered by group ID
   * @param groupId - The group ID to filter categories by
   * @param preserveSelectedCategoryId - Optional category ID to preserve after loading
   */
  private loadCategoriesByGroupId(groupId: number, preserveSelectedCategoryId?: number): void {
    this.categoryService.getCategoryByGroupId(groupId).subscribe({
      next: (categories) => {
        this.categories = Array.isArray(categories) ? categories : [];
        // Log first category to check structure
        if (this.categories.length > 0) {
        }

        // Preserve the selected category if it exists in the new data
        if (preserveSelectedCategoryId && this.categories.some(c => c.id === preserveSelectedCategoryId)) {
          this.form.get('fkCategoryId')?.setValue(preserveSelectedCategoryId, { emitEvent: false });
        }

        // Force change detection to update the UI
        setTimeout(() => {
        }, 0);
      },
      error: (error) => {
        this.categories = [];
      },
    });
  }

  loadAudienceTypes() {
    this.lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE).subscribe({
      next: (types) => {
        this.audienceTypes = Array.isArray(types) ? types : [];
      },
      error: (error) => {
        this.audienceTypes = [];
      },
    });
  }
  loadInternshipTypes() {
    this.lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.INTERNSHIP_TYPE).subscribe({
      next: (types) => {
        this.internshipTypes = Array.isArray(types) ? types : [];
      },
      error: (error) => {
        this.internshipTypes = [];
      },
    });
  }

  loadParticipatingEntities() {
    this.lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES).subscribe({
      next: (entities) => {
        this.participatingEntities = Array.isArray(entities) ? entities : [];
      },
      error: (error) => {
        this.participatingEntities = [];
      },
    });
  }

  loadMediaCoverageLevels() {
    this.lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL).subscribe({
      next: (levels) => {
        this.mediaCoverageLevels = Array.isArray(levels) ? levels : [];
        this.updateMediaCoverageOptions();
      },
      error: (error) => {
        this.mediaCoverageLevels = [];
        this.mediaCoverageOptions = [];
      },
    });
  }

  updateMediaCoverageOptions() {
    this.mediaCoverageOptions = this.mediaCoverageLevels.map(level => ({
      label: this.getLocalizedLookup(level),
      value: level.id
    }));
  }

  //#region modal dialogs
  openUnableModalAtLeastOneProduct(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.AT_LEAST_ONE_PRODUCT_REQUIRED',
      },
    });
  }

  openUnableModalExeedNoOfProducts(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.PRODUCTS_LIMIT_EXCEEDED',
      },
    });
  }

  openUnableModalDateExceedsLimit(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.DATE_EXCEEDS_LIMIT',
      },
    });
  }
  //#endregion

  /**
   * Validates if the duration between start and end date exceeds the max date setting
   */
  private validateDateDuration(): boolean {
    const startDate = this.form.get('issueDateGregorian')?.value;
    const endDate = this.form.get('dueDateGregorian')?.value;

    if (!startDate || !endDate) {
      return true; // Skip validation if dates are not set
    }

    const startDateTime = new Date(startDate).getTime();
    const endDateTime = new Date(endDate).getTime();
    const daysDifference = (endDateTime - startDateTime) / (1000 * 60 * 60 * 24);

    return daysDifference <= this.dateSettings.maxDate;
  }



  /**
   * Handle chips component value changes
   */
  onMediaCoverageChipsChange(value: any[]) {
    this.form.get('levelOfMediaCoverageIds')?.setValue(value, { emitEvent: false });
  }

  getMediaCoverageLabel(id: number): string {
    const item = this.mediaCoverageLevels.find(x => x.id === id);
    return item ? this.getLocalizedLookup(item) : '';
  }
}
