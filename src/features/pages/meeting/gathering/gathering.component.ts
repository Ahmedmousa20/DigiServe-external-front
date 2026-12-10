import { Component, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Breadcrumb } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import {
  ConfigStepperComponent,
  BaseStepperHostComponent,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { createGatheringSteps } from './gathering-steps.config';
import { Gathering } from '@/models/features/gathering/gathering';
import { GatheringService } from '@/services/gathering/gathering.service';
import { GatheringLookupDataService } from '@/services/gathering/gathering-lookup-data.service';
import { ToastService } from '@core/services/shared/toast.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { extractTimeString } from '@shared/utils/date-converter.util';
@Component({
  selector: 'app-gathering',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './gathering.component.html',
  styleUrl: './gathering.component.scss',
})
export class GatheringComponent
  extends BaseStepperHostComponent<Gathering>
  implements OnInit, AfterViewInit
{
  //#region Properties
  @ViewChild('stepper') override stepperRef!: ConfigStepperComponent;

  model: Gathering = new Gathering();
  form!: FormGroup;
  steps: ReturnType<typeof createGatheringSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  requestNumber: string | null = null;
  isEditMode: boolean = false;
  isDataLoaded: boolean = false;
    isDraft = false;
  isEdit = false;
  //#endregion

  //#region Constructor
  constructor(
    router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private translate: TranslateService,
    private gatheringService: GatheringService,
    private cdr: ChangeDetectorRef,
    private lookupDataService: GatheringLookupDataService,
    protected override toastService: ToastService,
    private dialog: MatDialog
  ) {
    super(router);
    this.orientation = 'vertical';
    this.autoSaveKey = 'gathering-registration';

    // Initialize model and steps
    this.model.buildForm();
    this.steps = createGatheringSteps(this.fb, this.model, this.translate);
  }
  //#endregion

  //#region Lifecycle Hooks
  protected override onInit(): void {
    this.home = { icon: 'pi pi-home', routerLink: '/' };

    // Check if we have resolved data from the route
    const resolvedData = this.route.snapshot.data['resolvedData'] as {
      gatheringData: Gathering | null;
      lookups: any;
      isDraft?: boolean;
      isClone?: boolean;
    } | null;

    this.requestNumber = this.route.snapshot.paramMap.get('requestNumber');

    if (resolvedData?.gatheringData && this.requestNumber) {
      // Edit, Draft, or Clone mode - use resolved data
      const isDraftMode = resolvedData.isDraft || false;
      const isCloneMode = resolvedData.isClone || false;

      if (isCloneMode) {
        // Clone mode - treat as new gathering but with pre-filled data
        this.isEditMode = false;
        this.initializeWithResolvedData(resolvedData.gatheringData, resolvedData.lookups, false);

        this.breadcrumbs = [
          { label: this.translate.instant('GATHERING.BREADCRUMB_HOME') },
          { label: this.translate.instant('GATHERING.BREADCRUMB_GATHERING') },
          {
            label: this.translate.instant('GATHERING.BREADCRUMB_CLONE') + ' ' + this.requestNumber,
          },
        ];
      } else {
        // Edit or Draft mode
        this.isEditMode = true;
        this.initializeWithResolvedData(
          resolvedData.gatheringData,
          resolvedData.lookups,
          isDraftMode
        );

        if (isDraftMode) {
          this.breadcrumbs = [
            { label: this.translate.instant('GATHERING.BREADCRUMB_HOME') },
            { label: this.translate.instant('GATHERING.BREADCRUMB_GATHERING') },
            {
              label:
                this.translate.instant('GATHERING.BREADCRUMB_DRAFT') + ' ' + this.requestNumber,
            },
          ];
        } else {
          this.breadcrumbs = [
            { label: this.translate.instant('GATHERING.BREADCRUMB_HOME') },
            { label: this.translate.instant('GATHERING.BREADCRUMB_GATHERING') },
            {
              label: this.translate.instant('GATHERING.BREADCRUMB_EDIT') + ' ' + this.requestNumber,
            },
          ];
        }
      }
    } else {
      // New gathering mode - still have lookup data available
      this.isEditMode = false;
      this.isDataLoaded = true;

      // Store lookup data for new gatherings too
      if (resolvedData?.lookups) {
        this.storeLookupData(resolvedData.lookups);
      }

      this.breadcrumbs = [
        { label: this.translate.instant('GATHERING.BREADCRUMB_HOME') },
        { label: this.translate.instant('GATHERING.BREADCRUMB_GATHERING') },
      ];
    }
  }

  ngAfterViewInit(): void {
    // Force UI update after view is fully initialized
    if (this.isEditMode && this.isDataLoaded) {
      // Use multiple timeouts to ensure proper timing
      setTimeout(() => {
        this.validateAndFixFormData();
      }, 100);

      setTimeout(() => {
        this.forceSelectComponentsUpdate();
      }, 300);

      setTimeout(() => {
        this.cdr.detectChanges();
      }, 500);
    }
  }
  //#endregion

  //#region Data Loading
  /**
   * Store lookup data for use by step components
   * Excludes groups data to ensure dynamic loading based on section selection
   * @param lookups - The resolved lookup data
   */
  private storeLookupData(lookups: any): void {
    // Create a copy of lookups without groups to force dynamic loading
    const lookupDataWithoutGroups = {
      ...lookups,
      groups: [], // Always start with empty groups array
    };

    this.lookupDataService.setLookupData(lookupDataWithoutGroups);
  }

  /**
   * Initialize component with resolved gathering data
   * @param gatheringData - The resolved gathering data from the route
   * @param lookups - The resolved lookup data
   * @param isDraftMode - Whether this is draft data or complete data
   */
  private initializeWithResolvedData(
    gatheringData: Gathering,
    lookups: any,
    isDraftMode: boolean = false
  ): void {
    // Store lookup data for step components
    this.storeLookupData(lookups);

    // The resolver has already loaded and transformed the data via the interceptor
    this.model = gatheringData;

    // Ensure sub-models are properly initialized with the loaded data
    this.model.initializeSubModels();

    // Recreate steps with the loaded model data
    this.steps = createGatheringSteps(this.fb, this.model, this.translate);

    // Mark data as loaded to trigger stepper render
    this.isDataLoaded = true;

    if (isDraftMode) {
    }

    // Validate and fix form data immediately after creation
    this.validateAndFixFormData();

    // Force change detection and UI update
    this.cdr.detectChanges();
  }

  /**
   * Validate and fix form data after loading from backend
   */
  private validateAndFixFormData(): void {
    this.steps.forEach((step) => {
      if (!step.form) return;

      const formGroup = step.form as FormGroup;

      Object.keys(formGroup.controls).forEach((controlName) => {
        const control = formGroup.get(controlName);
        if (!control) return;

        const currentValue = control.value;

        // Fix date fields
        if (this.isDateField(controlName) && currentValue) {
          if (!(currentValue instanceof Date)) {
            const dateValue = new Date(currentValue);
            if (!isNaN(dateValue.getTime())) {
              control.setValue(dateValue, { emitEvent: false });
            }
          }
        }

        // Fix time fields
        if (this.isTimeField(controlName) && currentValue) {
          if (!(currentValue instanceof Date)) {
            if (typeof currentValue === 'string') {
              const timeParts = currentValue.split(':');
              if (timeParts.length >= 2) {
                const baseDate = new Date();
                baseDate.setFullYear(2000, 0, 1);
                const hours = parseInt(timeParts[0]) || 0;
                const minutes = parseInt(timeParts[1]) || 0;
                const seconds = timeParts[2] ? parseInt(timeParts[2].split('.')[0]) || 0 : 0;
                baseDate.setHours(hours, minutes, seconds, 0);
                control.setValue(baseDate, { emitEvent: false });
              }
            }
          }
        }

        // Ensure select fields have proper values
        if (controlName.includes('fk') || controlName.includes('Id')) {
          if (currentValue !== null && currentValue !== undefined) {
            // Force the control to update its value
            control.setValue(currentValue, { emitEvent: false });
            control.markAsTouched();
          }
        }
      });

      // Update the entire form group
      formGroup.updateValueAndValidity({ emitEvent: false });
    });
  }

  /**
   * Public method to navigate to gathering edit page
   * @param requestNumber - The gathering request number
   *
   * @example
   * // Navigate to edit route (recommended - uses resolver):
   * this.navigateToEditGathering('GTH-0173110178a84bf3bd1a98a9f64ca7f6');
   */
  public navigateToEditGathering(requestNumber: string): void {
    this.router.navigate(['/admin/gathering/edit', requestNumber]);
  }

  /**
   * Public method to navigate to gathering draft page
   * @param requestNumber - The gathering request number
   *
   * @example
   * // Navigate to draft route (recommended - uses resolver):
   * this.navigateToDraftGathering('GTH-0173110178a84bf3bd1a98a9f64ca7f6');
   */
  public navigateToDraftGathering(requestNumber: string): void {
    this.router.navigate(['/admin/gathering/draft', requestNumber]);
  }

  /**
   * Test method to verify API integration
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testApiCall()
   */
  public testApiCall(): void {
    const testRequestNumber = 'GTH-0173110178a84bf3bd1a98a9f64ca7f6';

    this.gatheringService.getComplete(testRequestNumber).subscribe({
      next: (data) => {},
      error: (error) => {},
    });
  }

  /**
   * Test method to navigate to edit page with resolver
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testNavigateToEdit()
   */
  public testNavigateToEdit(): void {
    const testRequestNumber = 'GTH-0173110178a84bf3bd1a98a9f64ca7f6';
    this.navigateToEditGathering(testRequestNumber);
  }

  /**
   * Test method to navigate to draft page with resolver
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testNavigateToDraft()
   */
  public testNavigateToDraft(): void {
    const testRequestNumber = 'GTH-0173110178a84bf3bd1a98a9f64ca7f6';
    this.navigateToDraftGathering(testRequestNumber);
  }

  /**
   * Test method to verify interceptor is working with draft data
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testInterceptorWithDraft()
   */
  public testInterceptorWithDraft(): void {
    const testRequestNumber = 'GTH-0173110178a84bf3bd1a98a9f64ca7f6';

    this.gatheringService.getDraft(testRequestNumber).subscribe({
      next: (interceptedData) => {
        if (interceptedData instanceof Gathering) {
          const forms = interceptedData.buildForm();

          this.model = interceptedData;
          this.steps = createGatheringSteps(this.fb, this.model, this.translate);
          this.isDataLoaded = true;
          this.validateAndFixFormData();
          this.forceSelectComponentsUpdate();
        } else {
        }
      },
      error: (error) => {},
    });
  }

  /**
   * Force select components to update their display values
   */
  private forceSelectComponentsUpdate(): void {
    // Force change detection first
    this.cdr.detectChanges();

    // Process each step form
    this.steps.forEach((step) => {
      if (!step.form) return;

      const formGroup = step.form as FormGroup;

      Object.keys(formGroup.controls).forEach((controlName) => {
        const control = formGroup.get(controlName);
        if (!control) return;

        const currentValue = control.value;

        // For select controls (foreign keys), ensure they trigger UI update
        if (controlName.includes('fk') || controlName.includes('Id')) {
          if (currentValue !== null && currentValue !== undefined) {
            // Force value update with events to trigger UI refresh
            control.setValue(currentValue, { emitEvent: true });
            control.markAsTouched();
            control.markAsDirty();

            // Additional trigger for PrimeNG components
            setTimeout(() => {
              control.updateValueAndValidity({ emitEvent: true });
            }, 50);
          }
        }

        // For date controls, ensure proper Date objects
        if (this.isDateField(controlName) && currentValue) {
          if (!(currentValue instanceof Date)) {
            const dateValue = new Date(currentValue);
            if (!isNaN(dateValue.getTime())) {
              control.setValue(dateValue, { emitEvent: true });
              control.markAsTouched();
            }
          }
        }

        // For time controls, ensure proper Date objects
        if (this.isTimeField(controlName) && currentValue) {
          if (!(currentValue instanceof Date)) {
            if (typeof currentValue === 'string') {
              const timeParts = currentValue.split(':');
              if (timeParts.length >= 2) {
                const baseDate = new Date();
                baseDate.setFullYear(2000, 0, 1);
                const hours = parseInt(timeParts[0]) || 0;
                const minutes = parseInt(timeParts[1]) || 0;
                const seconds = timeParts[2] ? parseInt(timeParts[2].split('.')[0]) || 0 : 0;
                baseDate.setHours(hours, minutes, seconds, 0);
                control.setValue(baseDate, { emitEvent: true });
                control.markAsTouched();
              }
            }
          }
        }
      });

      // Update the entire form group with events
      formGroup.updateValueAndValidity({ emitEvent: true });
    });

    // Final change detection after all updates
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 100);
  }

  /**
   * Check if a form control name represents a date field
   */
  private isDateField(controlName: string): boolean {
    const dateFields = ['issueDateGregorian', 'dueDateGregorian'];
    return dateFields.includes(controlName);
  }

  /**
   * Check if a form control name represents a time field
   */
  private isTimeField(controlName: string): boolean {
    const timeFields = ['issueAppointment', 'dueAppointment'];
    return timeFields.includes(controlName);
  }

  /**
   * Test method to check date conversion
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testDateConversion()
   */
  public testDateConversion(): void {
    if (this.model?.meetingRequestCategoryAndAddressModel) {
      const licenseModel = this.model.meetingRequestCategoryAndAddressModel;
    }

    if (this.model?.meetingRequestDataModel) {
      const eventModel = this.model.meetingRequestDataModel;
    }
  }

  /**
   * Public method to force complete form refresh - useful for debugging
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).forceCompleteFormRefresh()
   */
  public forceCompleteFormRefresh(): void {
    if (!this.model || !this.isDataLoaded) {
      return;
    }

    this.steps = createGatheringSteps(this.fb, this.model, this.translate);

    this.validateAndFixFormData();

    this.forceSelectComponentsUpdate();

    this.cdr.detectChanges();

    // Debug the results
    setTimeout(() => {
      this.steps.forEach((step) => {});
    }, 200);
  }

  /**
   * Comprehensive debugging method to check the entire data flow
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).debugDataFlow()
   */
  public debugDataFlow(): void {
    if (this.model) {
      this.model.debugSubModels();
    }

    this.steps?.forEach((step) => {
      if (step.form) {
        const formGroup = step.form as FormGroup;
        Object.keys(formGroup.controls).forEach((controlName) => {
          const control = formGroup.get(controlName);
          if (
            control &&
            control.value !== null &&
            control.value !== undefined &&
            control.value !== ''
          ) {
          }
        });
      }
    });

    if (this.stepperRef) {
    }
  }

  /**
   * Test method to verify save draft functionality
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testSaveDraft()
   */
  public testSaveDraft(): void {
    this.onSaveDraftHandler();
  }

  /**
   * Test method to specifically test stepper API access
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).testStepperAPI()
   */
  public testStepperAPI(): void {
    if (!this.stepperRef) {
      return;
    }

    const currentStep = this.stepperRef.getCurrentStep?.();
    const visibleSteps = this.stepperRef.getVisibleSteps?.();
    const formData = this.mergeAllStepperValues();
    this.stepperRef.steps?.forEach((step, index) => {});
  }

  /**
   * Debug method to check stepper state using stepper public API
   * Call this method from browser console to test:
   * angular.getComponent(document.querySelector('app-gathering')).debugStepperState()
   */
  public debugStepperState(): void {
    if (this.stepperRef) {
      // Use stepper public methods
      // Get current step info
      const currentStep = this.stepperRef.getCurrentStep?.();
      // Get all visible steps
      const visibleSteps = this.stepperRef.getVisibleSteps?.();
      visibleSteps?.forEach((stepInfo) => {
        // Find the step definition in the public steps array
        const stepDef = this.stepperRef.steps.find((s) => s.id === stepInfo.id);
      });

      this.stepperRef.steps?.forEach((step, index) => {});
    }
  }

  /**
   * Helper method to load draft data (for future implementation)
   * This would be called when loading a saved draft
   */
  public loadDraftData(draftData: any): void {
    if (draftData?.gatheringModel) {
      // Update the model with draft data
      Object.assign(this.model, draftData.gatheringModel);
      this.model.initializeSubModels();

      // Recreate steps with the loaded draft data
      this.steps = createGatheringSteps(this.fb, this.model, this.translate);

      // Force UI update
      setTimeout(() => {
        this.forceSelectComponentsUpdate();
      }, 100);
    }
  }

  //#endregion

  //#region Save Draft Implementation

  /**
   * Use stepper API to get all steps values and forms
   * This method uses the stepper's built-in public methods to collect all form data
   */
  protected override mergeAllStepperValues(): Record<string, any> {
    if (!this.stepperRef) {
      return {};
    }

    // Method 1: Get all visible steps and their forms
    const stepForms: Record<string, any> = {};

    try {
      // Get all visible steps from the stepper
      const visibleSteps = this.stepperRef.getVisibleSteps?.();
      if (visibleSteps && visibleSteps.length > 0) {
        // For each visible step, try to get its form data
        visibleSteps.forEach((stepInfo) => {
          // Find the step definition in the original steps array
          const stepDef = this.stepperRef.steps.find((s) => s.id === stepInfo.id);
          if (stepDef && stepDef.form) {
            const formValue = stepDef.form.getRawValue();
            stepForms[stepInfo.id] = formValue;
          } else {
          }
        });
      }
    } catch (error) {}

    // Method 2: Fallback to direct steps access
    if (Object.keys(stepForms).length === 0) {
      const directSteps = this.stepperRef.steps || [];

      return directSteps.reduce(
        (acc, step) => {
          if (step.form) {
            const formValue = step.form.getRawValue();
            acc[step.id] = formValue;
          } else {
          }
          return acc;
        },
        {} as Record<string, any>
      );
    }

    return stepForms;
  }

  /**
   * Override the save draft handler to implement gathering-specific draft saving
   * Using flat structure like Informative Modification
   */
  protected override onSaveDraftHandler(): void {
    // 1. Merge all stepper form values
    const stepperData = this.mergeAllStepperValues();
    // 2. Validate that we have some meaningful data to save
    if (!stepperData || Object.keys(stepperData).length === 0) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('GATHERING.SAVE_DRAFT.NO_DATA_TO_SAVE'),
      });
      return;
    }

    // 3. Check if at least one step has valid data
    const hasValidData = Object.values(stepperData).some((stepData) => {
      const isValid = stepData && typeof stepData === 'object' && Object.keys(stepData).length > 0;
      return isValid;
    });

    if (!hasValidData) {
      this.toastService?.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('GATHERING.SAVE_DRAFT.FILL_SOME_DATA_FIRST'),
      });
      return;
    }

    // 4. Create a copy of the current model and map the stepper data to it
    const draftModel = new Gathering();
    draftModel.initializeSubModels();

    // Copy existing model data (like requestNumber if in edit mode)
    if (this.model.requestNumber) {
      draftModel.requestNumber = this.model.requestNumber;
    } else if (this.requestNumber) {
      draftModel.requestNumber = this.requestNumber;
    }
    if (this.model.id) {
      draftModel.id = this.model.id;
    }

    // Map stepper data to the model
    draftModel.mapStepDataToModel(stepperData);

    // 5. Create the draft payload structure using flat structure like Informative Modification
    const draftPayload = {
      meetingRequestCategoryAndAddressModel: draftModel.meetingRequestCategoryAndAddressModel,
      meetingRequestDataModel: draftModel.meetingRequestDataModel,
      meetingRequestOwnerDataModel: draftModel.meetingRequestOwnerDataModel,
      meetingHostPlaceModel: draftModel.meetingHostPlaceModel,
      serviceAttachmentModel: draftModel.serviceAttachmentModel,
      meetingRequestApprovalModel: draftModel.meetingRequestApprovalModel,
    };

    // Parse datetime to time-only format before saving draft
    if (draftPayload.meetingRequestCategoryAndAddressModel) {
      if (draftPayload.meetingRequestCategoryAndAddressModel.issueAppointment instanceof Date) {
        (draftPayload.meetingRequestCategoryAndAddressModel as any).issueAppointment =
          extractTimeString(draftPayload.meetingRequestCategoryAndAddressModel.issueAppointment) ||
          draftPayload.meetingRequestCategoryAndAddressModel.issueAppointment;
      }

      if (draftPayload.meetingRequestCategoryAndAddressModel.dueAppointment instanceof Date) {
        (draftPayload.meetingRequestCategoryAndAddressModel as any).dueAppointment =
          extractTimeString(draftPayload.meetingRequestCategoryAndAddressModel.dueAppointment) ||
          draftPayload.meetingRequestCategoryAndAddressModel.dueAppointment;
      }
    }

    // 6. Build API request
    const apiModel = {
      requestNumber: draftModel.requestNumber || '',
      jsonValue: JSON.stringify(draftPayload),
    };

    // 7. Call the service to save the draft
    this.gatheringService.saveDraft(apiModel).subscribe({
      next: (response) => {
        this.toastService?.messageService.add({
          severity: 'success',
          summary: this.translate.instant('COMMON.SUCCESS'),
          detail: this.translate.instant('GATHERING.SAVE_DRAFT.DRAFT_SAVED_SUCCESSFULLY'),
        });

        // Navigate to success page or gathering list
        // You can customize this navigation based on your app's routing structure
        this.router.navigate(['/my-orders'], {
          queryParams: {
            message: 'draft-saved',
            type: 'gathering',
          },
        });
      },
      error: (error) => {
        // Provide more specific error messages based on error type
        let errorMessage = this.translate.instant('GATHERING.SAVE_DRAFT.SAVE_FAILED_TRY_AGAIN');

        if (error.status === 400) {
          errorMessage = this.translate.instant('GATHERING.SAVE_DRAFT.INVALID_DATA_ERROR');
        } else if (error.status === 401) {
          errorMessage = this.translate.instant('GATHERING.SAVE_DRAFT.SESSION_EXPIRED_ERROR');
        } else if (error.status === 500) {
          errorMessage = this.translate.instant('GATHERING.SAVE_DRAFT.SERVER_ERROR');
        }

        this.toastService?.messageService.add({
          severity: 'error',
          summary: this.translate.instant('COMMON.ERROR'),
          detail: errorMessage,
        });
      },
    });
  }
  onNextClick(): void {
    if (this.isLastStep()) {
      const stepperData = this.mergeAllStepperValues();
      stepperData['order-summary'] = stepperData['order-summary'] || {};
      if (
        !stepperData['order-summary'].conditionsAndTermsApproval ||
        !stepperData['order-summary'].financialFeesApproval ||
        !stepperData['order-summary'].informationCorrectApproval ||
        !stepperData['order-summary'].electronicPortalApproval
      ) {
        this.openUnableModalToSubmit();
      }
    }
    this.next();
  }
  openUnableModalToSubmit(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.TERMS_APPROVAL_REQUIRED',
      },
    });
  }
  //#endregion
}
