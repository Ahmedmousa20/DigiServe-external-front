import { AfterViewInit, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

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

import { InternshipModificationService } from '@core/services/internship/Modification/internship-modification.service';
import { ToastService } from '@core/services/shared/toast.service';
import { DynamicNavigationService } from '@core/services/features/dynamic-navigation.Service';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

import { InternshipModification } from '@shared/models/features/internship/Modification/internshipModification';
import { ModificationReason } from '@shared/models/features/internship/Modification/forms/ModificationReason';
import { ModificationApproval } from '@shared/models/features/internship/Modification/forms/ModificationApproval';
import { ModificationPlace } from '@shared/models/features/internship/Modification/forms/ModificationPlace';
import { ModificationDate } from '@shared/models/features/internship/Modification/forms/ModificationDate';
import { ModificationGeneralData } from '@shared/models/features/internship/Modification/forms/generalData';
import { InternshipDetails } from '@shared/models/features/internship/internship-details';

import { createInternshipModificationSteps } from './internship-modification-steps.config';
import { toTimeOnlyString } from '@core/utils/general-helper';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { InternshipModificationDetails } from '@shared/models/features/internship/Modification/internshipModification-details';

/**
 * الشكل النهائي لقيم الـ stepper بعد الدمج باستخدام mergeAllStepperValues
 */
type InternshipStepperMerged = {
  requestEditDataAndPlaceModel: {
    items: any[];
    isDateChanged: boolean;
    modifyLocation: boolean;
    internshipId: number;
  } | null;
  requestModificationReasonModel: any;
  meetingRequestApprovalModel: any;
};

@Component({
  selector: 'app-internship-modification',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './internship-modification.component.html',
  styleUrl: './internship-modification.component.scss',
})
export class InternshipModificationComponent
  extends BaseStepperHostComponent<InternshipModification>
  implements OnInit, OnDestroy, AfterViewInit {

  declare form: FormGroup;
  declare model: InternshipModification;

  private destroy$ = new Subject<void>();
  private readonly dynamicService = inject(DynamicNavigationService);

  stepper!: StepperApi;
  steps = createInternshipModificationSteps(this.fb, this.model);

  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;

  id = 0;
  internshipDetails!: InternshipDetails;
  isUpdate = false;
  isCreate = false;
  isDraft = false;

  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  dialog = inject(MatDialog);

  constructor(
    router: Router,
    private fb: FormBuilder,
    private internshipModificationService: InternshipModificationService,
    private translate: TranslateService
  ) {
    super(router);
    this.orientation = 'vertical';
    this.autoSaveKey = 'internship-modification';
    this.model = new InternshipModification();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  InternshipModificationDetails!: InternshipModificationDetails;
  parentId: number = 0;

  getBaseInternshipDetails() {
    const baseId = this.parentId
      || this.InternshipModificationDetails?.meetingRequestModificationGeneralDataModel?.fkParentId
      || this.InternshipModificationDetails?.fkParentId
      || this.InternshipModificationDetails?.fkInternshipId;

    if (!baseId) {
      console.warn('[InternshipModification] No baseId found');
      return;
    }

    console.log('[InternshipModification] Loading base internship with ID:', baseId);

    const m = new InternshipDetails();
    const req = this.internshipModificationService
      .getPagedBuilder<InternshipDetails>()
      .selectAll(m)
      .filter('id', '=', baseId.toString())
      .include('Service', ['nameAr', 'name', 'id'])
      .include('Lookup', ['lookupAr', 'lookupEn'])
      .include('Category', ['nameAr', 'nameEn'])
      .include('Location', ['NameAr', 'NameEn'])
      .include('Region', ['lookupAr', 'lookupEn'])
      .include('City', ['SubLookupAr', 'SubLookupEn'])
      .include('Halls', ['fkHallId'])
      .build();

    this.internshipModificationService.executePaged(req).subscribe({
      next: (res: any) => {
        const paged = res.data ?? res;
        if (paged.items?.length > 0) {
          this.internshipDetails = paged.items[0];
          console.log('[InternshipModification] Loaded base internship:', this.internshipDetails);
        }
      },
      error: (err) => {
        console.error('[InternshipModification] Error loading base internship:', err);
      }
    });
  }

  protected override onInit(): void {
    this.breadcrumbs = [
      { label: this.translate.instant('INTERNSHIP.BREADCRUMB_HOME') },
      { label: this.translate.instant('INTERNSHIP.BREADCRUMB_WORKSHOP_EDIT') },
    ];

    this.id = Number(this.route.snapshot.paramMap.get('id'));

    const routeData = this.route.snapshot.data['internshipDetailsAndLookups'];
    this.internshipDetails = routeData?.baseInternshipDetails as InternshipDetails;

    this.initRouteFlags();

    console.log('[InternshipModification] onInit:', {
      isCreate: this.isCreate,
      isUpdate: this.isUpdate,
      isDraft: this.isDraft,
      hasBaseInternship: !!this.internshipDetails
    });
  }

  ngAfterViewInit(): void {
    const routeData = this.route.snapshot.data['internshipDetailsAndLookups'];
    const modDetails = routeData?.internshipModificationDetails;

    if (modDetails) {
      this.InternshipModificationDetails = modDetails;
      this.parentId = modDetails.meetingRequestModificationGeneralDataModel?.fkParentId
        || modDetails.fkParentId
        || modDetails.fkInternshipId
        || 0;

      console.log('[InternshipModification] Modification details set:', {
        id: modDetails.id,
        requestNumber: modDetails.requestNumber,
        parentId: this.parentId
      });
    }

    if (!this.internshipDetails && (this.isUpdate || this.isDraft)) {
      this.getBaseInternshipDetails();
    }
  }

  override beforeSave(model: InternshipModification, form: FormGroup): boolean {
    const mergedValues = this.mergeAllStepperValues();
    Object.assign(model, mergedValues);
    return true;
  }

  override saveFail(error: Error): void {
    console.error('Save failed:', error);
  }

  override afterSave(model: InternshipModification, dialogRef: any): void {
    // Handled in handleFinalStep
  }

  onNextClick(): void {
    const currentStep = this.getCurrentStep();
    if (currentStep?.form?.invalid) {
      currentStep.form.markAllAsTouched();
      return;
    }

    if (this.isLastStep()) {
      this.handleFinalStep(this.mergeAllStepperValues());
      return;
    }
    this.next();
  }

  protected override getFinalButtonLabel(): string {
    return 'حفظ و ارسال';
  }

  private buildInternshipModificationFromStepper(
    modification: InternshipStepperMerged,
    options?: { isDraft?: boolean }
  ): InternshipModification | null {
    const isDraft = options?.isDraft ?? false;

    if (!modification.requestEditDataAndPlaceModel) {
      if (!isDraft) {
        return null;
      }
      return null;
    }

    const internshipModification = new InternshipModification();
    const editDataAndPlace = modification.requestEditDataAndPlaceModel;

    if (editDataAndPlace?.items?.length) {
      const [placeValue = {}, dateValue = {}, generalData = {}] = editDataAndPlace.items;

      internshipModification.MeetingRequestModificationPlaceModel = Object.assign(
        new ModificationPlace(),
        placeValue
      );

      internshipModification.MeetingRequestModificationDateModel = Object.assign(
        new ModificationDate(),
        dateValue
      );

      internshipModification.MeetingRequestModificationGeneralDataModel = Object.assign(
        new ModificationGeneralData(),
        generalData
      );
    }

    if (modification.requestModificationReasonModel) {
      internshipModification.MeetingRequestModificationReasonModel = Object.assign(
        new ModificationReason(),
        modification.requestModificationReasonModel
      );
    }

    if (modification.meetingRequestApprovalModel) {
      internshipModification.MeetingRequestApprovalModel = Object.assign(
        new ModificationApproval(),
        modification.meetingRequestApprovalModel
      );
    }

    // Convert times to time-only strings
    if (internshipModification.MeetingRequestModificationDateModel) {
      internshipModification.MeetingRequestModificationDateModel.issueAppointment = toTimeOnlyString(
        internshipModification.MeetingRequestModificationDateModel.issueAppointment
      );
      internshipModification.MeetingRequestModificationDateModel.dueAppointment = toTimeOnlyString(
        internshipModification.MeetingRequestModificationDateModel.dueAppointment
      );
    }

    // Clean up unwanted fields
    delete (internshipModification as any)['$$__service_name__$$'];
    if (internshipModification.MeetingRequestModificationPlaceModel) {
      delete (internshipModification.MeetingRequestModificationPlaceModel as any)['locationType'];
      delete (internshipModification.MeetingRequestModificationPlaceModel as any)['eventVenueSpace'];
    }

    return internshipModification;
  }

  protected override onSaveDraftHandler(): void {
    const stepperValues = this.mergeAllStepperValues() as InternshipStepperMerged;
    const payload = this.buildInternshipModificationFromStepper(stepperValues, { isDraft: true });

    if (!payload) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'لم يتم تعديل البيانات، لا يمكن حفظ مسودة فارغة.',
      });
      return;
    }

    let objectPayload: any = { jsonValue: '', requestNumber: '' };
    let serializedPayload = JSON.stringify(payload);
    objectPayload.jsonValue = serializedPayload;

    this.internshipModificationService
      .saveDraft(objectPayload)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.toast.messageService.add({
          severity: 'success',
          summary: 'تم حفظ المسودة بنجاح',
        });
        this.router.navigate(['/my-orders']);
      });
  }

  protected handleFinalStepLocal(stepperValues: InternshipStepperMerged): void {
    const payload = this.buildInternshipModificationFromStepper(stepperValues, { isDraft: this.isDraft });

    if (!payload) {
      console.error('[InternshipModification] Failed to build payload');
      return;
    }

    const approvals = payload?.MeetingRequestApprovalModel;
    if (
      !approvals?.conditionsAndTermsApproval ||
      !approvals?.financialFeesApproval ||
      !approvals?.informationCorrectApproval
    ) {
      this.toast.messageService.add({
        severity: 'error',
        summary: 'يجب الموافقة على جميع الشروط والأحكام',
      });
      return;
    }

    // Ensure we have the parent ID set
    const effectiveParentId = this.internshipDetails?.id || this.parentId;
    if (payload.MeetingRequestModificationGeneralDataModel) {
      payload.MeetingRequestModificationGeneralDataModel.fkParentId = effectiveParentId;
    }

    console.log('[InternshipModification] Submitting with:', {
      isCreate: this.isCreate,
      isUpdate: this.isUpdate,
      isDraft: this.isDraft,
      parentId: effectiveParentId,
      modificationId: this.InternshipModificationDetails?.id
    });

    if (this.isCreate || this.isDraft) {
      // For create or draft continuation, we CREATE a new modification request
      // For draft, include the request number if it exists
      let requestNumber: string | null = null;

      if (this.isDraft) {
        // When continuing from a draft, we might have a request number
        requestNumber = this.route.snapshot.paramMap.get('requestNumber')
          || this.route.snapshot.paramMap.get('modificationRequestNumber')
          || null;
      }

      if (payload.MeetingRequestModificationGeneralDataModel) {
        payload.MeetingRequestModificationGeneralDataModel.requestNumber = requestNumber;
      }

      console.log('[InternshipModification] Creating new modification:', { requestNumber });

      this.internshipModificationService
        .create(payload)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            this.toast.messageService.add({
              severity: 'success',
              summary: 'تم إرسال طلب التعديل بنجاح'
            });

            let dialogConfig: MatDialogConfig = new MatDialogConfig();
            dialogConfig.data = { dataModel: res.data };
            const dialogRef = this.dialog.open(GenericSummaryModalComponent as any, dialogConfig);
            dialogRef.afterClosed().subscribe();
          },
          error: (err) => {
            console.error('[InternshipModification] Create failed:', err);
            this.toast.messageService.add({
              severity: 'error',
              summary: 'فشل في إرسال طلب التعديل'
            });
          },
        });
    } else if (this.isUpdate) {
      // For update, we need to include the modification ID and request number
      const modificationId = this.InternshipModificationDetails?.id
        || this.InternshipModificationDetails?.meetingRequestModificationGeneralDataModel?.id;

      const requestNumber = this.InternshipModificationDetails?.requestNumber
        || this.InternshipModificationDetails?.meetingRequestModificationGeneralDataModel?.requestNumber
        || this.route.snapshot.paramMap.get('internshipModificationRequestNumber');

      if (payload.MeetingRequestModificationGeneralDataModel) {
        payload.MeetingRequestModificationGeneralDataModel.id = modificationId;
        payload.MeetingRequestModificationGeneralDataModel.requestNumber = requestNumber;
      }

      console.log('[InternshipModification] Updating modification:', {
        modificationId,
        requestNumber
      });

      this.internshipModificationService
        .update(payload)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            this.toast.messageService.add({
              severity: 'success',
              summary: 'تم تحديث طلب التعديل بنجاح'
            });

            let dialogConfig: MatDialogConfig = new MatDialogConfig();
            dialogConfig.data = { dataModel: res.data };
            const dialogRef = this.dialog.open(GenericSummaryModalComponent as any, dialogConfig);
            dialogRef.afterClosed().subscribe();
          },
          error: (err) => {
            console.error('[InternshipModification] Update failed:', err);
            this.toast.messageService.add({
              severity: 'error',
              summary: 'فشل في تحديث طلب التعديل'
            });
          },
        });
    }
  }

  protected handleFinalStep(stepperValues: any): void {
    this.handleFinalStepLocal(stepperValues as InternshipStepperMerged);
  }

  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    this.isDraft = path.includes('draft');

    // Note: isDraft should NOT set isUpdate to true for proper payload building
    // The isDraft case is handled separately in handleFinalStepLocal

    console.log('[InternshipModification] Route flags:', {
      path,
      isCreate: this.isCreate,
      isUpdate: this.isUpdate,
      isDraft: this.isDraft
    });
  }

  openUserDetailsModal(response: any): void {
    let dialogConfig: MatDialogConfig = new MatDialogConfig();
    dialogConfig.data = { dataModel: response.data };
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