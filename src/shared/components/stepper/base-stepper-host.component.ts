import {
  Component,
  ViewChild,
  Input,
  Output,
  EventEmitter,
  OnInit,
  inject,
  Optional,
} from '@angular/core';
import { Router } from '@angular/router';
import { ConfigStepperComponent } from './config-stepper.component';
import { StepDefinition } from './stepper.types';
import {
  catchError,
  exhaustMap,
  filter,
  isObservable,
  Observable,
  of,
  Subject,
  switchMap,
} from 'rxjs';
import { FormGroup } from '@angular/forms';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { AlertService } from '@core/services/shared/alert.service';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { GenericSaveDraftModalComponent } from '@shared/generic-save-draft-modal/generic-save-draft-modal.component';
import { GenericSucessDraftModalComponent } from '@shared/generic-sucess-draft-modal/generic-sucess-draft-modal.component';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

/**
 * Declaration checkboxes of the request-summary steps (control name → label key).
 * Exhibition/summit forms and meeting forms use different control names for the same three declarations.
 */
const DECLARATION_LABELS: Readonly<Record<string, string>> = {
  isFeesNonRefundable: 'INFORMATIVE.FEES_NON_REFUNDABLE',
  isCorrectInfo: 'INFORMATIVE.INFORMATION_ACCURATE',
  isTermsAndConditions: 'INFORMATIVE.COMMIT_TO_TERMS',
  financialFeesApproval: 'INFORMATIVE.FEES_NON_REFUNDABLE',
  informationCorrectApproval: 'INFORMATIVE.INFORMATION_ACCURATE',
  conditionsAndTermsApproval: 'INFORMATIVE.COMMIT_TO_TERMS',
};

/**
 * Base class for components that host a ConfigStepper.
 * Provides common functionality like navigation, button states, and event handling.
 *
 * Usage:
 * ```typescript
 * @Component({...})
 * export class MyWizardComponent extends BaseStepperHostComponent {
 *   steps = MY_STEPS;
 *
 *   constructor(router: Router) {
 *     super(router);
 *   }
 * }
 * ```
 */
@Component({
  template: '', // Abstract component - no template
})
export abstract class BaseStepperHostComponent<
  Model extends BaseCrudModel<any, any, any>,
> implements OnInit {
  @ViewChild('stepper', { static: false }) stepperRef?: ConfigStepperComponent;
  save$: Subject<void> = new Subject();
  abstract model: Model;
  abstract form: FormGroup;
  // Required inputs that child classes must provide
  abstract steps: ReadonlyArray<StepDefinition>;

  // Optional inputs with sensible defaults
  @Input() linear = true;
  @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
  @Input() showBreadcrumb = false;
  @Input() autoSaveKey?: string;
  @Input() debug = false;

  //#region Dp
  alertService = inject(AlertService);
  matDialog = inject(MatDialog);
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };

  //#endregion

  // Outputs that child classes can override
  @Output() stepChange = new EventEmitter<{
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }>();
  @Output() navigationBlocked = new EventEmitter<{
    from: string;
    to: string;
    reason: string;
    details?: string;
  }>();
  @Output() navigationError = new EventEmitter<{ step: string; error: Error; phase: string }>();
  @Output() submit = new EventEmitter<Record<string, unknown>>();

  // Internal state
  protected currentStepIndex = 0;
  protected totalSteps = 0;

  // Optional services for default implementations
  protected toastService = inject(ToastService, { optional: true });
  protected translateService = inject(TranslateService, { optional: true });
  dialogMat = inject(MatDialog);
  protected calendarAttachments = inject(CalendarAttachmentsService);

  constructor(
    protected router: Router,
    @Optional() protected dialogRef?: MatDialogRef<any>
  ) {}

  ngOnInit(): void {
    this.totalSteps = this.steps.length;
    this.onInit();
    this.listenToSave();
  }
  // Save lifecycle hooks with default implementations
  saveFail(error: Error): void {
    console.error('Save failed:', error);
    this.toastService?.messageService.add({
      severity: 'error',
      summary: this.translateService?.instant('COMMON.ERROR') || 'خطأ',
      detail: this.translateService?.instant('COMMON.ERROR_MESSAGE') || 'حدث خطأ أثناء الحفظ',
    });
  }

  afterSave(model: Model, dialogRef?: MatDialogRef<any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    this.toastService?.messageService.add({
      severity: 'success',
      summary: this.translateService?.instant('COMMON.SUCCESS_TITLE') || 'نجح',
      detail: this.translateService?.instant('COMMON.SUCCESS_MESSAGE') || 'تم الحفظ بنجاح',
    });

    // Default behavior: navigate to my-orders or close dialog
    if (dialogRef) {
      dialogRef.close(model);
    } else {
      this.router.navigate(['/my-orders']);
    }
  }

  beforeSave(model: Model, form: FormGroup): Observable<boolean> | boolean {
    // Default implementation: merge stepper values if model has mapStepDataToModel method
    const stepperData = this.mergeAllStepperValues();

    if (typeof (model as any).mapStepDataToModel === 'function') {
      (model as any).mapStepDataToModel(stepperData);
    }

    return true;
  }
  // Hook for child classes to override
  protected onInit(): void {
    // Override in child classes if needed
  }

  // Navigation methods
  onStepChange(event: { id: string; index: number; direction: 'forward' | 'backward' }): void {
    this.currentStepIndex = event.index;
    this.stepChange.emit(event);
    this.onStepChanged(event);
  }

  // Hook for child classes to override
  protected onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {
    // Override in child classes if needed
  }

  onNavigationBlocked(event: { from: string; to: string; reason: string; details?: string }): void {
    console.warn('Navigation blocked:', event);
    this.navigationBlocked.emit(event);
    this.onNavigationBlockedHandler(event);
  }

  // Hook for child classes to override
  protected onNavigationBlockedHandler(event: {
    from: string;
    to: string;
    reason: string;
    details?: string;
  }): void {
    // Override in child classes for custom error handling
  }

  onNavigationError(event: { step: string; error: Error; phase: string }): void {
    console.error('Navigation failed:', event.error);
    this.navigationError.emit(event);
    this.onNavigationErrorHandler(event);
  }

  // Hook for child classes to override
  protected onNavigationErrorHandler(event: { step: string; error: Error; phase: string }): void {
    // Override in child classes for custom error handling
  }

  protected onSubmit(data: Record<string, unknown>): void {
    const dialogRef = this.matDialog.open(GenericSaveDraftModalComponent, {
      width: '600px',
      disableClose: true,
      data: {
        saveRequest: true,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      console.log('Confirmed:', confirmed);
      if (confirmed) {
    this.submit.emit(data);
    this.onSubmitHandler(data);
        }
    });

  }

  /**
   * Bind to the stepper's `(beforeNext)`: on the final submit, stops the submission when a
   * declaration checkbox of `summaryStepId` is not ticked and tells the user which ones must be accepted.
   */
  protected blockSubmitWithoutDeclarations(
    e: { nextStep: string | null; preventDefault: () => void },
    summaryStepId: string
  ): void {
    if (e.nextStep !== null) return;
    const form = this.getStepById(summaryStepId)?.form;
    if (!form) return;

    const missing = Object.keys(DECLARATION_LABELS).filter((name) => {
      const control = form.get(name);
      return !!control && control.value !== true;
    });
    if (!missing.length) return;

    e.preventDefault();
    missing.forEach((name) => form.get(name)?.markAsTouched());
    this.matDialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.DECLARATIONS_NOT_ACCEPTED',
        items: missing.map((name) => DECLARATION_LABELS[name]),
      },
    });
  }

  // Default submit handler - can be overridden
  protected onSubmitHandler(data: Record<string, unknown>): void {
     const dialogRef = this.matDialog.open(GenericSaveDraftModalComponent, {
      width: '600px',
      disableClose: true,
      data: {
        saveRequest: true,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      console.log('Confirmed:', confirmed);
      if (confirmed) {
        this.save$.next();
      }
    });
    // Default behavior: trigger save
  }

  // Button state methods
  isFirstStep(): boolean {
    return this.currentStepIndex === 0;
  }

  isLastStep(): boolean {
    return this.currentStepIndex === this.totalSteps - 1;
  }

  // Button action methods
  onCancel(): void {
    const dialogRef = this.matDialog.open(GenericSaveDraftModalComponent, {
      width: '600px',
      disableClose: true,
      data: {
        saveDraft: false,
        saveRequest: false,
        cancel: true,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      console.log('Confirmed:', confirmed);
      if (confirmed) {
        this.onCancelHandler();
      }
    });
  }

  // Hook for child classes to override
  protected onCancelHandler(): void {
    // Default: navigate to home
    this.router.navigate(['/my-orders']);
  }

  // onSaveDraft(): void {
  //   // Auto-save is handled automatically by the stepper when autoSaveKey is set
  //   // Custom save logic can be implemented in onSaveDraftHandler
  //   console.log('Saving draft...mooooooooooooooooooooooooooooo');
  //   this.onSaveDraftHandler();
  // }
  onSaveDraft(): void {
    const dialogRef = this.matDialog.open(GenericSaveDraftModalComponent, {
      width: '600px',
      disableClose: true,
      data: {
        saveDraft: true,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      console.log('Confirmed:', confirmed);
      if (confirmed) {
        this.onSaveDraftHandler();
      }
    });
  }

  // Hook for child classes to override
  protected onSaveDraftHandler(): void {
    // Override in child classes for custom save logic
  }

  // Button label methods
  getNextButtonLabel(): string {
    return this.isLastStep() ? this.getFinalButtonLabel() : this.getNextStepLabel();
  }

  // Hooks for child classes to override
  protected getNextStepLabel(): string {
    return this.translateService?.instant('COMMON.NEXT') || 'التالي'; // Next
  }

  protected getFinalButtonLabel(): string {
    return this.translateService?.instant('COMMON.SUBMIT') || 'إرسال'; // Submit
  }

  protected getCancelButtonLabel(): string {
    return this.translateService?.instant('COMMON.CANCEL') || 'إلغاء'; // Cancel
  }

  protected getSaveDraftLabel(): string {
    return this.translateService?.instant('COMMON.SAVE_DRAFT') || 'حفظ مسودة'; // Save Draft
  }

  protected getPreviousButtonLabel(): string {
    return this.translateService?.instant('COMMON.PREVIOUS') || 'السابق'; // Previous
  }

  // Stepper control methods
  next(): void {
    this.stepperRef?.next();
  }

  prev(): void {
    this.stepperRef?.prev();
  }

  goTo(idOrIndex: string | number): void {
    this.stepperRef?.go(idOrIndex);
  }

  // Utility methods
  getCurrentStep(): StepDefinition | undefined {
    return this.steps[this.currentStepIndex];
  }

  getStepById(id: string): StepDefinition | undefined {
    return this.steps.find((step) => step.id === id);
  }

  getStepIndex(id: string): number {
    return this.steps.findIndex((step) => step.id === id);
  }

  listenToSave() {
    this.save$
      .pipe(
        switchMap(() => {
          const result = this.beforeSave(this.model, this.form);
          return isObservable(result) ? result : of(result);
        }),
        filter((value) => value),
        switchMap((_) => of(this.model)),
        exhaustMap((model: Model) => {
          const save$ = model.save();
          return save$.pipe(
            catchError((error) => {
              this.saveFail(error);
    //             this.toastService?.messageService.add({
    //   severity: 'error',
    //   summary: this.translateService?.instant('COMMON.ERROR') || 'خطأ',
    //   detail: this.translateService?.instant('COMMON.ERROR_MESSAGE') || 'حدث خطأ أثناء الحفظ',
    // });
              return of({ error, model });
            })
          );
        }),
        filter((value) => {
          const hasError = 'error' in value && value.error != null;
          return !hasError;
        })
      )
      .subscribe((model: Model) => {
        // The request is stored, so the calendar documents it did not keep can
        // finally be deleted from the file server.
        this.calendarAttachments.flushDiscardedUploads();
        this.openUserDetailsModals(model);
        // this.afterSave(model, this.dialogRef);
      }
    );
  }

  protected mergeAllStepperValues(): Record<string, any> {
    if (!this.stepperRef) {
      console.warn('Stepper reference is not initialized yet');
      return {};
    }
    const allSteps = this.stepperRef?.steps;

    // const allSteps: StepDefinition[] = this.stepperRef['getSteps']();
    return this.mergeAllFormValues(allSteps);
  }

  private mergeAllFormValues(steps: readonly StepDefinition[]): Record<string, any> {
    return steps.reduce(
      (acc, step) => {
        if (step.form && step.form.valid) {
          acc[step.id] = step.form.getRawValue();
        }
        return acc;
      },
      {} as Record<string, any>
    );
  }
  // this modal to show user details after save
  openUserDetailsModals(response: any): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      dataModel: response.data,
    };
    const dialogRef = this.dialogMat.open(GenericSummaryModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe();
  }
  // modal show sucess message of modal draft
protected  openSucessDraftModal() {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      dataModel: {},
    };
    const dialogRef = this.dialogMat.open(GenericSucessDraftModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe();
  }
}
