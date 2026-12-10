import { Component, inject, OnInit } from '@angular/core';
import { Breadcrumb } from 'primeng/breadcrumb';
import {
  BaseStepperHostComponent,
  ConfigStepperComponent,
  StepperApi,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { createGatheringCancellationSteps } from './gathering-cancellation-steps.config';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { GatheringCancellation } from '@shared/models/features/gathering/Cancellation/gatheringCancellation';
import { ToastService } from '@core/services/shared/toast.service';
import { CancellationService } from '@/services/gathering/Cancellation/cancellation.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';

type GatheringCancellationStepperMerged = GatheringCancellation;

@Component({
  selector: 'app-gathering-cancelletion',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslatePipe,
  ],
  templateUrl: './gathering-cancelletion.component.html',
  styleUrl: './gathering-cancelletion.component.scss',
})
export class GatheringCancelletionComponent
  extends BaseStepperHostComponent<GatheringCancellation>
  implements OnInit
{
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly CancellationService = inject(CancellationService);
  private readonly dialog = inject(MatDialog);

  declare form: FormGroup;
  declare model: GatheringCancellation;
  dataFromResolver : any

  stepper!: StepperApi;
  steps = createGatheringCancellationSteps(this.fb);

  items: MenuItem[] | undefined;
  constructor(
    router: Router,
    private fb: FormBuilder
  ) {
    super(router);

    this.orientation = 'vertical';
    this.autoSaveKey = 'gathering-cancellation';
    this.model = new GatheringCancellation();
  }

  // لو حابب تستخدم onInit في BaseStepperHost
  protected override onInit(): void {
    this.items = [
      { label: 'INFORMATIVE.HOME', routerLink: '/' },
      { label: 'CANCELLATION.GATHERING_CANCELLATION' },
    ];
    // this.dataFromResolver = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];

    // this.getStepById('CancellationGeneralDataModel')?.form?.patchValue(this.dataFromResolver, {
    //   emitEvent: false,
    // });
  }

  override saveFail(error: Error): void {}

  // override afterSave(model: any, dialogRef?: MatDialogRef<any>): void {
  //   const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
  //   this.alertService.showSuccessMessage(successObject);
  // }

  override beforeSave(model: GatheringCancellation, form: FormGroup): boolean {
    const merged = this.mergeAllStepperValues() as GatheringCancellationStepperMerged;
    const cancellation = this.buildGatheringCancellationFromStepper(merged, {
      isDraft: false,
    });

    if (!cancellation) return false;

    Object.assign(model, cancellation);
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
  protected override getFinalButtonLabel(): string {
    return 'حفظ و ارسال';
  }

  private buildGatheringCancellationFromStepper(
    merged: GatheringCancellationStepperMerged,
    options?: { isDraft?: boolean }
  ): GatheringCancellation | null {
    const isDraft = options?.isDraft ?? false;

    // لو merged undefined/null أو object فاضي
    if (!merged || Object.keys(merged).length === 0) {
      if (!isDraft) return null;
      return null;
    }

    const gatheringCancellation = new GatheringCancellation();

    Object.assign(gatheringCancellation, merged);

    // لو فيه meta props من cast-response
    delete (gatheringCancellation as any)['$__service_name__$'];

    return gatheringCancellation;
  }

  protected handleFinalStep(): void {
    const merged = this.mergeAllStepperValues() as GatheringCancellationStepperMerged;

    const cancellation = this.buildGatheringCancellationFromStepper(merged, {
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
    const hasUpdate = this.router.url.includes('update');
    if (hasUpdate) {
      this.CancellationService.update(merged).subscribe({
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

    this.CancellationService.create(merged).subscribe({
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

  protected override onSaveDraftHandler(): void {
    const merged = this.mergeAllStepperValues() as GatheringCancellationStepperMerged;

    const cancellation = this.buildGatheringCancellationFromStepper(merged, {
      isDraft: true,
    });

    if (!cancellation) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'لم يتم إدخال بيانات كافية لحفظ مسودة.',
      });
      return;
    }

    const requestNumber =
      (cancellation as any).parentRequestNumber ?? (cancellation as any).requestNumber ?? '';

    const draftPayload = {
      requestNumber,
      jsonValue: JSON.stringify(cancellation),
    };

    this.CancellationService.saveDraft(draftPayload).subscribe({
      next: () => {
        this.toast.messageService.add({
          severity: 'success',
          summary: 'تم',
          detail: 'تم حفظ الطلب كمسودة بنجاح.',
        });

        this.router.navigate(['/my-orders']);
      },
      error: (err) => {
        this.toast.messageService.add({
          severity: 'error',
          summary: 'خطأ',
          detail: 'حدث خطأ أثناء حفظ المسودة.',
        });
      },
    });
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
