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
import { createInternshipCancellationSteps } from './internship-cancellation-steps.config';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { InternshipCancellation } from '@shared/models/features/internship/Cancellation/internshipCancellation';
import { ToastService } from '@core/services/shared/toast.service';
import { CancellationService } from '@core/services/internship/Cancellation/cancellation.service';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';

type InternshipCancellationStepperMerged = InternshipCancellation;

@Component({
  selector: 'app-internship-cancelletion',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    RouterModule,
    TranslateModule,
  ],
  templateUrl: './internship-cancelletion.component.html',
  styleUrl: './internship-cancelletion.component.scss',
})
export class InternshipCancelletionComponent
  extends BaseStepperHostComponent<InternshipCancellation>
  implements OnInit
{
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly CancellationService = inject(CancellationService);
  private readonly dialog = inject(MatDialog);

  declare form: FormGroup;
  declare model: InternshipCancellation;

  dataFromResolver : any

  stepper!: StepperApi;
  steps = createInternshipCancellationSteps(this.fb);

  items!: MenuItem[];
  constructor(
    router: Router,
    private fb: FormBuilder
  ) {
    super(router);

    this.orientation = 'vertical';
    this.autoSaveKey = 'internship-cancellation';
    this.model = new InternshipCancellation();
  }

  // لو حابب تستخدم onInit في BaseStepperHost
  protected override onInit(): void {
    // ممكن تضيف breadcrumbs هنا
    this.initBreadcrumb();
     this.dataFromResolver = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];

       this.getStepById('CancellationGeneralDataModel')?.form?.patchValue(this.dataFromResolver, {
         emitEvent: false,
       });




  }

  override saveFail(error: Error): void {}

  // override afterSave(model: any, dialogRef?: MatDialogRef<any>): void {
  //   const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
  //   this.alertService.showSuccessMessage(successObject);
  // }
  private initBreadcrumb() {
    this.items = [
      { label: 'INFORMATIVE.HOME', routerLink: '/' },
      { label: 'CANCELLATION.INTERNSHIP_CANCELLATION' },
    ];
  }
  override beforeSave(model: InternshipCancellation, form: FormGroup): boolean {
    debugger
    const merged = this.mergeAllStepperValues() as InternshipCancellationStepperMerged;
    const cancellation = this.buildInternshipCancellationFromStepper(merged, {
      isDraft: false,
    });
      const mainData = this.mergeAllStepperValues();
      if (mainData['CancellationGeneralDataModel']) {
        Object.assign(model.CancellationGeneralDataModel, mainData['CancellationGeneralDataModel']);
      }
       if (mainData['MeetingRequestApprovalModel']) {
         Object.assign(
           model.MeetingRequestApprovalModel,
           mainData['CancellationGeneralDataModel']
         );
       }

    if (!cancellation) return false;
         if (mainData['CancellationGeneralDataModel']) {
           Object.assign(
             model.CancellationGeneralDataModel,
             mainData['CancellationGeneralDataModel']
           );
         }
            if (mainData['MeetingRequestApprovalModel']) {
              Object.assign(
                model.MeetingRequestApprovalModel,
                mainData['MeetingRequestApprovalModel']
              );
            }

    // Object.assign(model, cancellation);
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

  private buildInternshipCancellationFromStepper(
    merged: InternshipCancellationStepperMerged,
    options?: { isDraft?: boolean }
  ): InternshipCancellation | null {
    const isDraft = options?.isDraft ?? false;

    // لو merged undefined/null أو object فاضي
    if (!merged || Object.keys(merged).length === 0) {
      if (!isDraft) return null;
      return null;
    }

    const internshipCancellation = new InternshipCancellation();

    Object.assign(internshipCancellation, merged);

    // لو فيه meta props من cast-response
    delete (internshipCancellation as any)['$$__service_name__$$'];

    return internshipCancellation;
  }

  protected handleFinalStep(): void {
    const merged = this.mergeAllStepperValues() as InternshipCancellationStepperMerged;

    const cancellation = this.buildInternshipCancellationFromStepper(merged, {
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
    const isUpdate = this.route.snapshot.routeConfig?.path?.includes('update');

    if (isUpdate) {
      this.CancellationService.update(merged).subscribe({
        next: (res) => {
          this.openUserDetailsModal(res);
        },
        error: (err) => console.error(err),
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
  protected override onSaveDraftHandler(): void {
    const merged = this.mergeAllStepperValues() as InternshipCancellationStepperMerged;

    const cancellation = this.buildInternshipCancellationFromStepper(merged, {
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

  //#region handle form patch

  private patchFormFromApi(api: InternshipCancellation) {


    const steps = [
      { id: 'CancellationGeneralDataModel', data: api.CancellationGeneralDataModel },
      { id: 'MeetingRequestApprovalModel', data: api.MeetingRequestApprovalModel },

    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });
    // halls
  }

}
