import { Component, inject, OnInit, Inject, Optional } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DialogRef, DIALOG_DATA } from '@angular/cdk/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { Select } from 'primeng/select';
import { EventManager } from '@shared/models/event-manager';
import { EventManagerService } from '@core/services/event-manager/event-manager.service';
import { AuthService } from '@core/services/auth/auth.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastService } from '@core/services/shared/toast.service';
import { CustomValidators, startsWithTenValidator } from '@shared/validators/custom-validators';
import { ArabicOnlyDirective } from '@shared/directives/arabic-only.directive';
import { EnglishOnlyDirective } from '@shared/directives/english-only.directive';

/**
 * Add Manager Modal Component
 * 
 * A modal dialog component for creating new event manager records.
 * Provides a form with validation for all required event manager fields.
 * 
 * Features:
 * - Reactive form with validation (required fields, email format, phone format)
 * - Real-time validation feedback
 * - Error handling for POST failures
 * - Loading state during submission
 * - Cancel functionality
 * 
 * The modal is typically opened by the EventManagerComponent when users need to
 * create a new event manager that doesn't exist in the system.
 * 
 * @example
 * Opening the modal programmatically:
 * ```typescript
 * const dialogRef = this.dialog.open<{ success: boolean; manager: EventManager }>(
 *   AddManagerModalComponent,
 *   {
 *     width: '800px',
 *     maxWidth: '95vw',
 *     disableClose: false
 *   }
 * );
 * 
 * dialogRef.closed.subscribe(result => {
 *   if (result && result.success) {
 *     console.log('New manager created:', result.manager);
 *   }
 * });
 * ```
 * 
 * @returns On successful creation: { success: true, manager: EventManager }
 * @returns On cancel: undefined
 */
@Component({
  selector: 'app-add-manager-modal',
  standalone: true,
  imports: [
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    Select,
    TranslateModule,
    ArabicOnlyDirective,
    EnglishOnlyDirective,
  ],
  templateUrl: './add-manager-modal.component.html',
  styleUrl: './add-manager-modal.component.scss',
})
export class AddManagerModalComponent implements OnInit {
  /**
   * Layout direction (LTR/RTL) based on current language
   */
  declare direction: LAYOUT_DIRECTION_ENUM;

  /**
   * Injected services
   */
  languageService = inject(LanguageService);
  dialogRef = inject(DialogRef);
  fb = inject(FormBuilder);
  managerService = inject(EventManagerService);
  authService = inject(AuthService);
  translateService = inject(TranslateService);
  toastService = inject(ToastService);

  /**
   * Reactive form for event manager data entry
   */
  managerForm!: FormGroup;



  /**
   * Indicates whether form submission is in progress
   */
  isSubmitting: boolean = false;

  /**
   * Error message to display if submission fails
   */
  error: string | null = null;

  /**
   * Indicates whether lookups are being loaded
   */
  isLoadingLookups: boolean = false;

  constructor(@Optional() @Inject(DIALOG_DATA) public data: any) { }

  /**
   * Proof types - loaded from backend via lookup service
   * TODO: Replace with LOOKUP_TYPE_ENUM.DOCUMENT_TYPE when available
   */
  proofTypes: any[] = [];

  /**
   * Nationalities - loaded from backend via lookup service
   */
  nationalities: any[] = [];

  /**
   * Genders - loaded from backend via lookup service
   */
  genders: any[] = [];

  /**
   * Education levels - loaded from backend via lookup service
   */
  educationLevels: any[] = [];

  /**
   * Initialize the component
   * - Set layout direction based on current language
   * - Initialize proof types with translations
   * - Initialize the form with validation rules
   * - Load available regions and lookups
   */
  ngOnInit() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;

    this.initProofTypes();
    this.initForm();
    this.loadAllLookups();
  }

  /**
   * Initialize proof types with translations
   */
  initProofTypes() {
    this.proofTypes = [
      {
        id: 1,
        name: this.translateService.instant('MANAGER.PROOF_TYPES.NATIONAL_ID'),
        nameAr: 'هوية وطنية',
        code: 'national_id'
      },
      {
        id: 2,
        name: this.translateService.instant('MANAGER.PROOF_TYPES.PASSPORT'),
        nameAr: 'جواز سفر',
        code: 'passport'
      },
      {
        id: 3,
        name: this.translateService.instant('MANAGER.PROOF_TYPES.RESIDENCE'),
        nameAr: 'إقامة',
        code: 'residence'
      },
    ];
  }

  /**
   * Initialize the reactive form with validation rules
   * Sets up all form controls with appropriate validators matching backend API:
   * - Required fields: proofType, idNumber, nameAr, nameEn, nationality, gender, phoneNumber, alternatePhone, email, educationLevel
   * - All fields are now required
   * - Email format validation for email field
   * - Phone format validation for phoneNumber and alternatePhone fields
   * - Arabic characters only for nameAr (using CustomValidators.pattern('AR_NUM'))
   * - English characters only for nameEn (using CustomValidators.pattern('ENG_NUM'))
   */
  initForm() {
    this.managerForm = this.fb.group({
      proofType: [null, Validators.required],
      idNumber: [''],
      nameAr: ['', [Validators.required, CustomValidators.pattern('AR_NUM')]],
      nameEn: ['', [Validators.required, CustomValidators.pattern('ENG_NUM')]],
      nationality: [null, Validators.required],
      gender: [null, Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[+]?[0-9]+$/)]],
      alternatePhone: ['', [Validators.required, Validators.pattern(/^[+]?[0-9]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      educationLevel: [null, Validators.required],
    });

    // Handle conditional validation for idNumber
    this.handleProofTypeChanges();
  }

  /**
   * Set up conditional validation for idNumber based on proofType
   */
  private handleProofTypeChanges(): void {
    this.managerForm.get('proofType')?.valueChanges.subscribe(value => {
      const idNumberCtrl = this.managerForm.get('idNumber');

      if (!idNumberCtrl) {
        return;
      }

      if (value === 1) {
        idNumberCtrl.setValidators([
          Validators.required,
          startsWithTenValidator(),
        ]);
      } else {
        idNumberCtrl.clearValidators();
        idNumberCtrl.setValue(null, { emitEvent: false });
      }

      idNumberCtrl.updateValueAndValidity();
    });
  }


  /**
   * Load all required lookups from the backend
   * Loads all active lookups (nationalities, genders, education levels)
   */
  loadAllLookups() {
    this.isLoadingLookups = true;
    this.error = null;

    this.authService.getActiveRegisterLookup().subscribe({
      next: (lookups) => {
        // Filter lookups by type
        if (lookups && lookups.length) {
          this.nationalities = lookups.filter(
            (x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.NATIONALITY
          );
          this.genders = lookups.filter(
            (x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.GENDER
          );
          this.educationLevels = lookups.filter(
            (x) => x.fkLookupTypeId === LOOKUP_TYPE_ENUM.EDUCATIONAL_LEVEL
          );
        }

        this.isLoadingLookups = false;
      },
      error: (err) => {
        console.error('Error loading lookups:', err);
        this.error = this.translateService.instant('MANAGER.ADD_MANAGER_MODAL.ERRORS.LOADING_FAILED');
        this.isLoadingLookups = false;
      }
    });
  }

  /**
   * Close the modal without saving
   * Returns undefined to indicate cancellation
   */
  close() {
    this.dialogRef.close();
  }

  /**
   * Handle form submission
   * Validates the form and calls saveManager if valid
   * Marks all fields as touched to show validation errors if invalid
   */
  onSubmit() {
    if (this.managerForm.valid) {
      this.saveManager();
    } else {
      this.managerForm.markAllAsTouched();
    }
  }

  /**
   * Save manager to backend
   * 
   * Converts form data to EventManager model and sends POST request to backend.
   * On success, closes the modal and returns the saved manager with server-generated ID.
   * On failure, displays appropriate error message and keeps modal open.
   * 
   * Error handling:
   * - Network errors (status 0): Connection failure message
   * - Client errors (4xx): Invalid data message
   * - Server errors (5xx): Generic error message
   * - Custom backend messages: Displays the specific error from backend
   */
  saveManager() {
    this.isSubmitting = true;
    this.error = null;

    // Convert form data to EventManager model
    const manager = EventManager.fromFormData(this.managerForm.value);

    // Save to backend
    this.managerService.createManager(manager).subscribe({
      next: (savedManager) => {
        this.isSubmitting = false;

        // Show success toaster message
        this.toastService.show(
          'success',
          'MANAGER.ADD_MANAGER_MODAL.SUCCESS.MANAGER_ADDED_DETAIL',
          'MANAGER.ADD_MANAGER_MODAL.SUCCESS.MANAGER_ADDED'
        );

        // Return the saved manager with server-generated ID
        this.dialogRef.close({
          success: true,
          manager: savedManager
        });
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Error saving manager:', err);

        // Set error message for display
        if (err.error?.message) {
          this.error = err.error.message;
        } else if (err.status === 0) {
          this.error = this.translateService.instant('MANAGER.ADD_MANAGER_MODAL.ERRORS.CONNECTION_FAILED');
        } else if (err.status >= 400 && err.status < 500) {
          this.error = this.translateService.instant('MANAGER.ADD_MANAGER_MODAL.ERRORS.INVALID_DATA');
        } else {
          this.error = this.translateService.instant('MANAGER.ADD_MANAGER_MODAL.ERRORS.SAVE_FAILED');
        }
      }
    });
  }
}
