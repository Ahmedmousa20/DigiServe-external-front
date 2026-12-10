import { Component, inject, OnInit } from '@angular/core';
import { Breadcrumb } from 'primeng/breadcrumb';
import {
  BaseStepperHostComponent,
  ConfigStepperComponent,
  StepDefinition,
  StepperApi,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { createLectureCancellationSteps } from './lecture-cancellation-steps.config';
import { ToastService } from '@core/services/shared/toast.service';
import { CancellationService } from '@core/services/workshop/Cancellation/cancellation.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { LectureCancellation } from '@shared/models/features/Lecture/Cancellation/LectureCancellation';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { GenericSaveDraftModalComponent } from '@shared/generic-save-draft-modal/generic-save-draft-modal.component';
type LectureCancellationStepperMerged = LectureCancellation;

@Component({
  selector: 'app-lecture-cancelletion',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './lecture-cancelletion.component.html',
  styleUrl: './lecture-cancelletion.component.scss',
})
export class LectureCancelletionComponent
  extends BaseStepperHostComponent<LectureCancellation>
  implements OnInit
{
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly CancellationService = inject(CancellationService);
  declare form: FormGroup;
  declare model: LectureCancellation;
  private readonly dialog = inject(MatDialog);
  stepper!: StepperApi;
  steps = createLectureCancellationSteps(this.fb);

  // ==================== UI / Routing ====================

  breadcrumbs: MenuItem[] | undefined;
  items: MenuItem[] | undefined;
  constructor(
    router: Router,
    private fb: FormBuilder
  ) {
    super(router);

    // إعدادات الـ stepper الأساسية
    this.orientation = 'vertical';
    this.autoSaveKey = 'lecture-cancellation';
  }
  protected override onInit(): void {
    this.items = [
      { label: 'INFORMATIVE.HOME', routerLink: '/' },
      { label: 'CANCELLATION.LECTURE_CANCELLATION' },
    ];
  }
  override saveFail(error: Error): void {}
  override afterSave(model: any, dialogRef?: MatDialogRef<any>): void {}

  override beforeSave(model: LectureCancellation, form: FormGroup): boolean {
    const mergedValues = this.mergeAllStepperValues();
    Object.assign(model, mergedValues);
    return true;
  }

  // protected override onSubmitHandler(data: Record<string, unknown>): void {
  //   this.handleFinalStep();
  // }
  onNextClick(): void {
    if (this.isLastStep()) {
      this.handleFinalStep();
      return;
    }

    const currentStep = this.getCurrentStep();
    if (currentStep?.form?.invalid) {
      currentStep.form.markAllAsTouched();
      return;
    }

    this.next();
  }
  private buildLectureCancellationFromStepper(
    merged: LectureCancellationStepperMerged,
    options?: { isDraft?: boolean }
  ): LectureCancellation | null {
    const isDraft = options?.isDraft ?? false;

    // لو merged undefined/null أو object فاضي
    if (!merged || Object.keys(merged).length === 0) {
      if (!isDraft) return null;
      return null;
    }

    const lectureCancellation = new LectureCancellation();

    Object.assign(lectureCancellation, merged);

    // لو فيه meta props من cast-response
    delete (lectureCancellation as any)['$__service_name__$'];

    return lectureCancellation;
  }
  protected handleFinalStep(): void {
    const merged = this.mergeAllStepperValues() as LectureCancellationStepperMerged;

    const cancellation = this.buildLectureCancellationFromStepper(merged, {
      isDraft: false,
    });

    if (!cancellation) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'البيانات غير مكتملة، لا يمكن إرسال الطلب.',
      });
      return;
    }

    const summaryStepForm = this.getStepById('MeetingRequestApprovalModel')?.form;
    const approvals = summaryStepForm?.getRawValue();

    if (
      !approvals?.conditionsAndTermsApproval ||
      !approvals?.financialFeesApproval ||
      !approvals?.informationCorrectApproval
    ) {
      this.openUnableModalToSubmit();
      return;
    }

    // باقي حقول ملخص الطلب زي ملاحظات مقدم الطلب لما الطلب يكون راجع لاستكمال المتطلبات
    if (summaryStepForm?.invalid) {
      summaryStepForm.markAllAsTouched();
      return;
    }
    const isUpdate = this.route.snapshot.routeConfig?.path?.includes('update') || this.router.url.includes('update');

    if (isUpdate) {
      const dialogRef = this.dialog.open(GenericSaveDraftModalComponent, {
        width: '600px',
        disableClose: true,
        data: {
          saveRequest: true,
        },
      });

      dialogRef.afterClosed().subscribe((confirmed: boolean) => {
        if (confirmed) {
          this.CancellationService.update(merged).subscribe({
            next: (res) => {
              this.openUserDetailsModal(res);
            },
            error: (err) => console.error(err),
          });
        }
      });
    } else {
      this.CancellationService.create(merged).subscribe({
        next: (res) => {
          this.openUserDetailsModal(res);
        },
        error: (err) => console.error(err),
      });
    }
  }
   openUserDetailsModal(response: any): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      dataModel: response.data,
    };

    const dialogRef = this.dialog.open(GenericSummaryModalComponent as any, dialogConfig);
    dialogRef.afterClosed().subscribe();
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
}
