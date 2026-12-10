import { CancellationGeneralDataModel } from '@shared/models/features/workshop/Cancellation/forms/CancellationGeneralDataModel';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';

import { Breadcrumb } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';

import {
  ConfigStepperComponent,
  BaseStepperHostComponent,
  StepperFooterComponent,
  StepperApi,
} from '@shared/components/stepper';

import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { WorkshopModificationService } from '@core/services/workshop/Modification/workshop-modification.service';
import { ToastService } from '@core/services/shared/toast.service';

import { WorkShopModification } from '@shared/models/features/workshop/Modification/workshopModification';
import { ModificationReason } from '@shared/models/features/workshop/Modification/forms/ModificationReason';
import { ModificationApproval } from '@shared/models/features/workshop/Modification/forms/ModificationApproval';
import { ModificationPlace } from '@shared/models/features/workshop/Modification/forms/ModificationPlace';
import { ModificationDate } from '@shared/models/features/workshop/Modification/forms/ModificationDate';
import { ModificationGeneralData } from '@shared/models/features/workshop/Modification/forms/generalData';
import { WorkShopDetails } from '@shared/models/features/workshop/workshop-details';

import { createWorkshopModificationSteps } from './workshop-modification-steps.config';
import { toTimeOnlyString } from '@core/utils/general-helper';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

/**
 * الشكل النهائي لقيم الـ stepper بعد الدمج باستخدام mergeAllStepperValues
 */
type WorkshopStepperMerged = {
  requestEditDataAndPlaceModel: {
    items: any[];
    isDateChanged: boolean;
    modifyLocation: boolean;
    workshopId: number;
  } | null;
  requestModificationReasonModel: any;
  meetingRequestApprovalModel: any;
};

@Component({
  selector: 'app-workshop-modification',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './workshop-modification.component.html',
  styleUrl: './workshop-modification.component.scss',
})
export class WorkshopModificationComponent
  extends BaseStepperHostComponent<WorkShopModification>
  implements OnInit
{
  // ==================== BaseStepperHost configuration ====================

  declare form: FormGroup;
  declare model: WorkShopModification;

  stepper!: StepperApi;
  steps = createWorkshopModificationSteps(this.fb, new WorkShopModification());

  // ==================== UI / Routing ====================

  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;

  id = 0;
  workshopDetails!: WorkShopDetails;
  isUpdate = false;
  isCreate = false;

  // ==================== DI ====================

  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  dialog = inject(MatDialog);
  constructor(
    router: Router,
    private fb: FormBuilder,
    private workshopModificationService: WorkshopModificationService,
    private translate: TranslateService
  ) {
    super(router);

    // إعدادات الـ stepper الأساسية
    this.orientation = 'vertical';
    this.autoSaveKey = 'workshop-modification';
    this.model = new WorkShopModification();
  }

  // ==================== Lifecycle ====================

  protected override onInit(): void {
    this.breadcrumbs = [
      { label: this.translate.instant('WORKSHOP.BREADCRUMB_HOME') },
      { label: this.translate.instant('WORKSHOP.BREADCRUMB_WORKSHOP_EDIT') },
    ];
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.workshopDetails = this.route.snapshot.data['workshopDetailsAndLookups']
      .baseWorkshopDetails as WorkShopDetails;
    this.initRouteFlags();
  }

  // ==================== Hooks from BaseStepperHost ====================

  /**
   * يُنفّذ قبل الحفظ في السيناريوهات التي تستخدم الحفظ العام للـ BaseStepperHost
   * هنا نكتفي بدمج قيم الـ stepper داخل الـ model
   */
  override beforeSave(model: WorkShopModification, form: FormGroup): boolean {
    const mergedValues = this.mergeAllStepperValues();
    Object.assign(model, mergedValues);
    return true;
  }

  override saveFail(error: Error): void {}

  override afterSave(model: WorkShopModification, dialogRef: any): void {}
  // override onSubmitHandler(data: Record<string, unknown>): void {
  //
  //   this.handleFinalStep();
  // }
  onNextClick(): void {
    if (this.isLastStep()) {
      this.handleFinalStep();
      return;
    }
    this.next();
  }
  /**
   * يتم استدعاؤه عند اكتمال جميع الخطوات (الزر الأخير في الـ stepper)
   */

  protected override getFinalButtonLabel(): string {
    return 'حفظ و ارسال';
  }

  // ==================== Mapping Helpers ====================

  /**
   * Helper: يحول ناتج mergeAllStepperValues إلى كائن WorkShopModification
   * @param modification ناتج دمج كل قيم الـ stepper
   * @param options isDraft: يسمح بالحفظ الجزئي في حالة المسودة
   */
  private buildWorkShopModificationFromStepper(
    modification: WorkshopStepperMerged,
    options?: { isDraft?: boolean }
  ): WorkShopModification | null {
    const isDraft = options?.isDraft ?? false;
    // في الحالتين (مسودة أو نهائي) نحتاج على الأقل بيانات المكان/التاريخ
    if (!modification.requestEditDataAndPlaceModel) {
      if (!isDraft) {
        // في الحفظ النهائي لا نستمر إذا لم يوجد تعديل حقيقي
        return null;
      }
      // في المسودة يمكن أن نسمح بحفظ فارغ إذا حابب، هنا اخترنا عدم السماح أيضاً
      return null;
    }

    const workShopModification = new WorkShopModification();

    // ========== Place + Date + General Data ==========
    const editDataAndPlace = modification.requestEditDataAndPlaceModel;

    if (editDataAndPlace?.items?.length) {
      const [placeValue = {}, dateValue = {}, generalData = {}] = editDataAndPlace.items;

      workShopModification.MeetingRequestModificationPlaceModel = Object.assign(
        new ModificationPlace(),
        placeValue
      );

      workShopModification.MeetingRequestModificationDateModel = Object.assign(
        new ModificationDate(),
        dateValue
      );

      workShopModification.MeetingRequestModificationGeneralDataModel = Object.assign(
        new ModificationGeneralData(),
        generalData
      );
    }

    // ========== Reason ==========
    if (modification.requestModificationReasonModel) {
      workShopModification.MeetingRequestModificationReasonModel = Object.assign(
        new ModificationReason(),
        modification.requestModificationReasonModel
      );
    }

    // ========== Approval ==========
    if (modification.meetingRequestApprovalModel) {
      workShopModification.MeetingRequestApprovalModel = Object.assign(
        new ModificationApproval(),
        modification.meetingRequestApprovalModel
      );
    }
    workShopModification.MeetingRequestModificationDateModel.issueAppointment = toTimeOnlyString(
      workShopModification.MeetingRequestModificationDateModel.issueAppointment
    );
    workShopModification.MeetingRequestModificationDateModel.dueAppointment = toTimeOnlyString(
      workShopModification.MeetingRequestModificationDateModel.dueAppointment
    );
    delete (workShopModification as any)['$$__service_name__$$'];
    delete (workShopModification.MeetingRequestModificationPlaceModel as any)['locationType'];
    // delete (workShopModification.MeetingRequestModificationDateModel as any)['issueDateHijri'];
    // delete (workShopModification.MeetingRequestModificationDateModel as any)['dueDateHijri'];

    return workShopModification;
  }

  // ==================== Final Submit (حفظ وإرسال) ====================

  protected handleFinalStep(): void {
    const modification = this.mergeAllStepperValues() as WorkshopStepperMerged;

    const workShopModification = this.buildWorkShopModificationFromStepper(modification, {
      isDraft: false,
    });

    const approvals = workShopModification?.MeetingRequestApprovalModel;

    if (
      !approvals?.conditionsAndTermsApproval ||
      !approvals?.financialFeesApproval ||
      !approvals?.informationCorrectApproval
    ) {
        this. openUnableModalToSubmit();
        return;
    }
    if (this.isCreate) {
      this.workshopModificationService.create(workShopModification).subscribe({
        next: (res) => {
          // const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
          this.openUserDetailsModal(res);
        },
        error: (err) => console.error(err),
      });
    } else if (this.isUpdate) {
      this.workshopModificationService.update(workShopModification).subscribe({
        next: (res) => {
          // const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
          this.openUserDetailsModal(res);
        },
        error: (err) => console.error(err),
      });
    }
  }
  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
  }

  // ==================== Save Draft (حفظ كمسودة) ====================

  protected override onSaveDraftHandler(): void {
    const modification = this.mergeAllStepperValues() as WorkshopStepperMerged;

    const workShopModification = this.buildWorkShopModificationFromStepper(modification, {
      isDraft: true,
    });

    if (!workShopModification) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'لم يتم تعديل البيانات، لا يمكن حفظ مسودة فارغة.',
      });
      return;
    }

    // Parse datetime to time-only format before saving draft
    workShopModification.MeetingRequestModificationDateModel.issueAppointment = toTimeOnlyString(
      workShopModification.MeetingRequestModificationDateModel.issueAppointment
    );
    workShopModification.MeetingRequestModificationDateModel.dueAppointment = toTimeOnlyString(
      workShopModification.MeetingRequestModificationDateModel.dueAppointment
    );

    // الـ API الخاص بالمسودة يتوقع requestNumber + jsonValue
    const draftPayload = {
      requestNumber: this.workshopDetails?.requestNumber || '',
      jsonValue: JSON.stringify(workShopModification),
    };

    this.workshopModificationService.saveDraft(draftPayload).subscribe({
      next: () => {
        const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
        this.alertService.showSuccessMessage(successObject);
        this.router.navigate(['/my-orders']);
      },
      error: (err) => console.error(err),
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
