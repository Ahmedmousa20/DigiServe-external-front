import { CancellationGeneralDataModel } from '@shared/models/features/gathering/Cancellation/forms/CancellationGeneralDataModel';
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

import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { GatheringModificationService } from '@core/services/gathering/Modification/gathering-modification.service';
import { ToastService } from '@core/services/shared/toast.service';

import { GatheringModification } from '@shared/models/features/gathering/Modification/gatheringModification';
import { ModificationReason } from '@shared/models/features/gathering/Modification/forms/ModificationReason';
import { ModificationApproval } from '@shared/models/features/gathering/Modification/forms/ModificationApproval';
import { ModificationPlace } from '@shared/models/features/gathering/Modification/forms/ModificationPlace';
import { ModificationDate } from '@shared/models/features/gathering/Modification/forms/ModificationDate';
import { ModificationGeneralData } from '@shared/models/features/gathering/Modification/forms/generalData';
import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';

import { createGatheringModificationSteps } from './gathering-modification-steps.config';
import { toTimeOnlyString } from '@/utils/general-helper';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';

/**
 * الشكل النهائي لقيم الـ stepper بعد الدمج باستخدام mergeAllStepperValues
 */
type GatheringStepperMerged = {
  requestEditDataAndPlaceModel: {
    items: any[];
    isDateChanged: boolean;
    modifyLocation: boolean;
    gatheringId: number;
  } | null;
  requestModificationReasonModel: any;
  meetingRequestApprovalModel: any;
};

@Component({
  selector: 'app-gathering-modification',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslatePipe,
  ],
  templateUrl: './gathering-modification.component.html',
  styleUrl: './gathering-modification.component.scss',
})
export class GatheringModificationComponent
  extends BaseStepperHostComponent<GatheringModification>
  implements OnInit
{
  // ==================== BaseStepperHost configuration ====================

  declare form: FormGroup;
  declare model: GatheringModification;

  stepper!: StepperApi;
  steps = createGatheringModificationSteps(this.fb, new GatheringModification());

  // ==================== UI / Routing ====================

  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;

  id = 0;
  gatheringDetails!: GatheringDetails;
  isUpdate = false;
  isCreate = false;

  // ==================== DI ====================

  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  dialog = inject(MatDialog);
  constructor(
    router: Router,
    private fb: FormBuilder,
    private gatheringModificationService: GatheringModificationService,
    private translate: TranslateService
  ) {
    super(router);

    // إعدادات الـ stepper الأساسية
    this.orientation = 'vertical';
    this.autoSaveKey = 'gathering-modification';
    this.model = new GatheringModification();
  }

  // ==================== Lifecycle ====================

  protected override onInit(): void {
    this.breadcrumbs = [
      { label: this.translate.instant('GATHERING.BREADCRUMB_HOME') },
      { label: this.translate.instant('GATHERING.BREADCRUMB_GATHERING_EDIT') },
    ];
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.gatheringDetails = this.route.snapshot.data['gatheringDetailsAndLookups']
      .baseGatheringDetails as GatheringDetails;
    this.initRouteFlags();
  }

  // ==================== Hooks from BaseStepperHost ====================

  /**
   * يُنفّذ قبل الحفظ في السيناريوهات التي تستخدم الحفظ العام للـ BaseStepperHost
   * هنا نكتفي بدمج قيم الـ stepper داخل الـ model
   */
  override beforeSave(model: GatheringModification, form: FormGroup): boolean {
    const mergedValues = this.mergeAllStepperValues();
    Object.assign(model, mergedValues);
    return true;
  }

  override saveFail(error: Error): void {}

  override afterSave(model: GatheringModification, dialogRef: any): void {}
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
   * Helper: يحول ناتج mergeAllStepperValues إلى كائن GatheringModification
   * @param modification ناتج دمج كل قيم الـ stepper
   * @param options isDraft: يسمح بالحفظ الجزئي في حالة المسودة
   */
  private buildGatheringModificationFromStepper(
    modification: GatheringStepperMerged,
    options?: { isDraft?: boolean }
  ): GatheringModification | null {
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

    const gatheringModification = new GatheringModification();

    // ========== Place + Date + General Data ==========
    const editDataAndPlace = modification.requestEditDataAndPlaceModel;

    if (editDataAndPlace?.items?.length) {
      const [placeValue = {}, dateValue = {}, generalData = {}] = editDataAndPlace.items;

      gatheringModification.MeetingRequestModificationPlaceModel = Object.assign(
        new ModificationPlace(),
        placeValue
      );

      gatheringModification.MeetingRequestModificationDateModel = Object.assign(
        new ModificationDate(),
        dateValue
      );

      gatheringModification.MeetingRequestModificationGeneralDataModel = Object.assign(
        new ModificationGeneralData(),
        generalData
      );
    }

    // ========== Reason ==========
    if (modification.requestModificationReasonModel) {
      gatheringModification.MeetingRequestModificationReasonModel = Object.assign(
        new ModificationReason(),
        modification.requestModificationReasonModel
      );
    }

    // ========== Approval ==========
    if (modification.meetingRequestApprovalModel) {
      gatheringModification.MeetingRequestApprovalModel = Object.assign(
        new ModificationApproval(),
        modification.meetingRequestApprovalModel
      );
    }
    gatheringModification.MeetingRequestModificationDateModel.issueAppointment = toTimeOnlyString(
      gatheringModification.MeetingRequestModificationDateModel.issueAppointment
    );
    gatheringModification.MeetingRequestModificationDateModel.dueAppointment = toTimeOnlyString(
      gatheringModification.MeetingRequestModificationDateModel.dueAppointment
    );
    delete (gatheringModification as any)['$__service_name__$'];
    delete (gatheringModification.MeetingRequestModificationPlaceModel as any)['locationType'];
    // delete (gatheringModification.MeetingRequestModificationDateModel as any)['issueDateHijri'];
    // delete (gatheringModification.MeetingRequestModificationDateModel as any)['dueDateHijri'];

    return gatheringModification;
  }

  // ==================== Final Submit (حفظ وإرسال) ====================

  protected handleFinalStep(): void {
    const modification = this.mergeAllStepperValues() as GatheringStepperMerged;

    const gatheringModification = this.buildGatheringModificationFromStepper(modification, {
      isDraft: false,
    });

    const approvals = gatheringModification?.MeetingRequestApprovalModel;

    if (
      !approvals?.conditionsAndTermsApproval ||
      !approvals?.financialFeesApproval ||
      !approvals?.informationCorrectApproval
    ) {
        this. openUnableModalToSubmit();
        return;
    }
    if (this.isCreate) {
      this.gatheringModificationService.create(gatheringModification).subscribe({
        next: (res: any) => {
          // const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
          this.openUserDetailsModal(res);
        },
        error: (err: any) => console.error(err),
      });
    } else if (this.isUpdate) {
      this.gatheringModificationService.update(gatheringModification).subscribe({
        next: (res: any) => {
          // const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
          this.openUserDetailsModal(res);
        },
        error: (err: any) => console.error(err),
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
    const modification = this.mergeAllStepperValues() as GatheringStepperMerged;

    const gatheringModification = this.buildGatheringModificationFromStepper(modification, {
      isDraft: true,
    });

    if (!gatheringModification) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'لم يتم تعديل البيانات، لا يمكن حفظ مسودة فارغة.',
      });
      return;
    }

    // Parse datetime to time-only format before saving draft
    gatheringModification.MeetingRequestModificationDateModel.issueAppointment = toTimeOnlyString(
      gatheringModification.MeetingRequestModificationDateModel.issueAppointment
    );
    gatheringModification.MeetingRequestModificationDateModel.dueAppointment = toTimeOnlyString(
      gatheringModification.MeetingRequestModificationDateModel.dueAppointment
    );

    // الـ API الخاص بالمسودة يتوقع requestNumber + jsonValue
    const draftPayload = {
      requestNumber: this.gatheringDetails?.requestNumber || '',
      jsonValue: JSON.stringify(gatheringModification),
    };

    this.gatheringModificationService.saveDraft(draftPayload).subscribe({
      next: () => {
        const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
        this.alertService.showSuccessMessage(successObject);
        this.router.navigate(['/my-orders']);
      },
      error: (err: any) => console.error(err),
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
