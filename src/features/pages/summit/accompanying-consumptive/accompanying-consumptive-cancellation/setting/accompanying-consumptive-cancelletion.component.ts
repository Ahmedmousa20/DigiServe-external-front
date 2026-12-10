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
import { ToastService } from '@core/services/shared/toast.service';
import { CancellationService } from '@core/services/workshop/Cancellation/cancellation.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { LectureCancellation } from '@shared/models/features/Lecture/Cancellation/LectureCancellation';
import { createAccompanyingConsumptiveCancellationSteps } from './accompanying-consumptive-cancellation-steps.config';

@Component({
  selector: 'app-Consumptive-cancelletion',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './accompanying-consumptive-cancelletion.component.html',
  styleUrl: './accompanying-consumptive-cancelletion.component.scss',
})
export class AccompanyingConsumptiveCancelletionComponent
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
  steps = createAccompanyingConsumptiveCancellationSteps(this.fb);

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
      { label: 'CANCELLATION.ACCOMPANYING_CONSUMPTIVE_CANCELLATION' },
    ];
  }
  override saveFail(error: Error): void {}
  override afterSave(model: any, dialogRef?: MatDialogRef<any>): void {}

  override beforeSave(model: LectureCancellation, form: FormGroup): boolean {
    const mergedValues = this.mergeAllStepperValues();
    Object.assign(model, mergedValues);
    return true;
  }

  onNextClick(): void {
    if (this.isLastStep()) {
      this.handleFinalStep();
      return;
    }
    this.next();
  }
  protected handleFinalStep(): void {
    const modification = this.mergeAllStepperValues() as LectureCancellation;
    console.log(modification);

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

    const hasUpdate = this.router.url.includes('update');
    if (hasUpdate) {
      this.CancellationService.update(modification).subscribe({
        next: () => {
          const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };

          this.alertService.showSuccessMessage(successObject);
          setTimeout(() => {
            this.router.navigate(['/my-orders']);
          }, 1000);
        },
        error: (err) => console.error(err),
      });
      return;
    }

    this.CancellationService.create(modification).subscribe({
      next: () => {
        const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };

        this.alertService.showSuccessMessage(successObject);
        setTimeout(() => {
          this.router.navigate(['/my-orders']);
        }, 1000);
      },
      error: (err) => console.error(err),
    });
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
