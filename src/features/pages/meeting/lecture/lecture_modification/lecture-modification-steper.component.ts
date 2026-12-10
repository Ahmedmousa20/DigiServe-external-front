import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';

import { Breadcrumb } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import {
  ConfigStepperComponent,
  StepperFooterComponent,
  StepperApi,
  BaseStepperHostComponent,
} from '@shared/components/stepper';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastService } from '@core/services/shared/toast.service';
import { toTimeOnlyString } from '@core/utils/general-helper';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { createLectureModificationSteps } from './lecture-modification-steps.config';
import { LectureModification } from '@shared/models/features/Lecture/modification/lectureModificationI';
import { LectureDetails } from '@shared/models/features/Lecture/lectureDetails';
import { LectureModificationService } from '@core/services/Lecture/modification/lecture-modification.service';
import { LectureModificationPlace } from '@shared/models/features/Lecture/modification/forms/lectureModificationPlace';
import { LectureModificationApproval } from '@shared/models/features/Lecture/modification/forms/lectureModificationApproval';
import { LectureModificationReason } from '@shared/models/features/Lecture/modification/forms/lectureModificationReason';
import { LectureModificationGeneralData } from '@shared/models/features/Lecture/modification/forms/lectureGeneralData';
import { LectureModificationDate } from '@shared/models/features/Lecture/modification/forms/lectureModificationDate';
type LectureStepperMerged = {
  requestEditDataAndPlaceModel: {
    items: any[];
    isDateChanged: boolean;
    modifyLocation: boolean;
    lectureId: number;
  } | null;
  requestModificationReasonModel: any;
  meetingRequestApprovalModel: any;
};
@Component({
  selector: 'app-lecture-modification-steper',
    imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './lecture-modification-steper.component.html',
  styleUrl: './lecture-modification-steper.component.scss'
})
export class LectureModificationSteperComponent   extends BaseStepperHostComponent<LectureModification>
  implements OnInit{
  // ==================== BaseStepperHost configuration ====================

  declare form: FormGroup;
  declare model: LectureModification;

  stepper!: StepperApi;
  steps = createLectureModificationSteps(this.fb, new LectureModification());

  // ==================== UI / Routing ====================

  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;

  id = 0;
  lectureDetails!: LectureDetails;
  isUpdate = false;
  isCreate = false;

  // ==================== DI ====================

  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  dialog = inject(MatDialog);
  constructor(
    router: Router,
    private fb: FormBuilder,
    private lectureModificationService: LectureModificationService,
    private translate: TranslateService
  ) {
    super(router);

    // إعدادات الـ stepper الأساسية
    this.orientation = 'vertical';
    this.autoSaveKey = 'lecture-modification';
    this.model = new LectureModification();
  }

  // ==================== Lifecycle ====================

  protected override onInit(): void {
    this.breadcrumbs = [
      { label: this.translate.instant('WORKSHOP.BREADCRUMB_HOME') },
      { label: this.translate.instant('LECTURE.BREADCRUMB_LECTURE_EDIT') },
    ];
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.lectureDetails = this.route.snapshot.data['lectureDetailsAndLookups']
      .baseLectureDetails as LectureDetails;
    this.initRouteFlags();
  }

  // ==================== Hooks from BaseStepperHost ====================

  /**
   * يُنفّذ قبل الحفظ في السيناريوهات التي تستخدم الحفظ العام للـ BaseStepperHost
   * هنا نكتفي بدمج قيم الـ stepper داخل الـ model
   */
  override beforeSave(model: LectureModification, form: FormGroup): boolean {
    const mergedValues = this.mergeAllStepperValues();
    Object.assign(model, mergedValues);
    return true;
  }

  override saveFail(error: Error): void {}

  override afterSave(model: LectureModification, dialogRef: any): void {}

  onNextClick(): void {
    const isDateChanged = (this.steps[0].form.controls as any)['isDateChanged'].value
    const modifyLocation = (this.steps[0].form.controls as any)['modifyLocation'].value
    if (this.isLastStep()) {
      this.handleFinalStep();
      return;
    }
   else if (!isDateChanged && !modifyLocation) {
        this.dialog.open(GenericModalAlertComponent, {
          width: '400px',
          data: {
            title: 'LECTURE.LECTURE_SORY',
            message: 'LECTURE.LECTURE_VALIDATION_DATE_PLACE',
          },
        });
        return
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
   * Helper: يحول ناتج mergeAllStepperValues إلى كائن LectureModification
   * @param modification ناتج دمج كل قيم الـ stepper
   * @param options isDraft: يسمح بالحفظ الجزئي في حالة المسودة
   */
  private buildLectureModificationFromStepper(
    modification: LectureStepperMerged,
    options?: { isDraft?: boolean }
  ): LectureModification | null {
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

    const lectureModification = new LectureModification();

    // ========== Place + Date + General Data ==========
    const editDataAndPlace = modification.requestEditDataAndPlaceModel;

    if (editDataAndPlace?.items?.length) {
      const [placeValue = {}, dateValue = {}, generalData = {}] = editDataAndPlace.items;

      lectureModification.MeetingRequestModificationPlaceModel = Object.assign(
        new LectureModificationPlace(),
        placeValue
      );

      lectureModification.MeetingRequestModificationDateModel = Object.assign(
        new LectureModificationDate(),
        dateValue
      );

      lectureModification.MeetingRequestModificationGeneralDataModel = Object.assign(
        new LectureModificationGeneralData(),
        generalData
      );
    }

    // ========== Reason ==========
    if (modification.requestModificationReasonModel) {
      lectureModification.MeetingRequestModificationReasonModel = Object.assign(
        new LectureModificationReason(),
        modification.requestModificationReasonModel
      );
    }

    // ========== Approval ==========
    if (modification.meetingRequestApprovalModel) {
      lectureModification.MeetingRequestApprovalModel = Object.assign(
        new LectureModificationApproval(),
        modification.meetingRequestApprovalModel
      );
    }
    lectureModification.MeetingRequestModificationDateModel.issueAppointment = toTimeOnlyString(
      lectureModification.MeetingRequestModificationDateModel.issueAppointment
    );
    lectureModification.MeetingRequestModificationDateModel.dueAppointment = toTimeOnlyString(
      lectureModification.MeetingRequestModificationDateModel.dueAppointment
    );
    delete (lectureModification as any)['$$__service_name__$$'];
    delete (lectureModification.MeetingRequestModificationPlaceModel as any)['locationType'];
    // delete (lectureModification.MeetingRequestModificationDateModel as any)['issueDateHijri'];
    // delete (lectureModification.MeetingRequestModificationDateModel as any)['dueDateHijri'];

    return lectureModification;
  }

  // ==================== Final Submit (حفظ وإرسال) ====================

  protected handleFinalStep(): void {
    const modification = this.mergeAllStepperValues() as LectureStepperMerged;

    const lectureModification = this.buildLectureModificationFromStepper(modification, {
      isDraft: false,
    });

    const approvals = lectureModification?.MeetingRequestApprovalModel;

    if (
      !approvals?.conditionsAndTermsApproval ||
      !approvals?.financialFeesApproval ||
      !approvals?.informationCorrectApproval
    ) {
        this. openUnableModalToSubmit();
        return;
    }
    if (this.isCreate) {
      this.lectureModificationService.create(lectureModification).subscribe({
        next: (res) => {
          // const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
          this.openUserDetailsModal(res);
        },
        error: (err) => console.error(err),
      });
    } else if (this.isUpdate) {
      this.lectureModificationService.update(lectureModification).subscribe({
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
    const modification = this.mergeAllStepperValues() as LectureStepperMerged;

    const lectureModification = this.buildLectureModificationFromStepper(modification, {
      isDraft: true,
    });

    if (!lectureModification) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'لم يتم تعديل البيانات، لا يمكن حفظ مسودة فارغة.',
      });
      return;
    }

    // الـ API الخاص بالمسودة يتوقع requestNumber + jsonValue
    const draftPayload = {
      requestNumber: '',
      jsonValue: JSON.stringify(lectureModification),
    };

    this.lectureModificationService.saveDraft(draftPayload).subscribe({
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
