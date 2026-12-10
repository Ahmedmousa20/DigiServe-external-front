import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FormWizardStepComponent, StepperApi } from '../..';
import {
  CancelRequestDataComponent,
  ModelDetails,
} from '@/features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';

import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';
import { CancellationDetails } from '@shared/models/features/gathering/Cancellation/forms/Cancellation-details';
import { LanguageService } from '@/services/shared/language.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-gathering-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './gathering-cancel-request-data.component.html',
  styleUrl: './gathering-cancel-request-data.component.scss',
})
export class GatheringCancelRequestDataComponent
  implements OnInit, FormWizardStepComponent
{
  // ======== يحقن ActivatedRoute لقراءة الـ resolvers ========
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  // ======== واجهة الـ Stepper ========
  // الـ Stepper الخارجي (FormWizard) عادة بيضخ الفورم والـ stepper instance
  form!: FormGroup;
  stepper!: StepperApi;

  // ======== داتا التجمع والـ ModelDetails ========
  gatheringDetails!: GatheringDetails;
  ModelDetails!: ModelDetails;

  // ======== فلاغات وضع الشاشة (create / update / draft) ========
  isCreate = false;
  isUpdate = false;
  isDraft = false;

  // ======== داتا الـ Cancellation و الـ Draft (لو متاحة من resolvers) ========
  cancellationDetails?: CancellationDetails;
  draftDetails?: any; // عدّل الـ type لو عندك موديل مخصص للـ draft

  ngOnInit(): void {
    // 1) تحديد نوع الـ route: create / update / draft
    this.initRouteFlags();

    // 2) تحميل داتا الـ resolvers (gatheringDetails + CancellationDetails + draftDetails)
    this.initRouteData();

    // 3) تهيئة الفورم لأول مرة فقط
    this.initFormInitialValuesFromParent();
  }

  // =========================
  // 1) تحديد نوع الـ Route
  // =========================
  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';

    // مثال: gathering/:id/cancellation/create أو gathering/:id/cancellation/update/:id
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    this.isDraft = path.includes('draft'); // لو عندك مسار draft
  }

  // =========================
  // 2) قراءة داتا الـ resolvers
  // =========================
  private initRouteData(): void {
    // داتا التجمع الأساسية
    this.gatheringDetails = this.route.snapshot.data['gatheringDetails'].data
      .items[0] as GatheringDetails;

    // تجهيز ModelDetails المشتركة التي تستخدم في العرض فقط
    this.ModelDetails = {
      nameAr: this.gatheringDetails.nameAr || '',
      nameEn: this.gatheringDetails.nameEn || '',
      shortName: this.gatheringDetails.shortName || '',
      issueDateGregorian: this.gatheringDetails.issueDateGregorian || '',
      dueDateGregorian: this.gatheringDetails.dueDateGregorian || '',
      cityAr: this.gatheringDetails?.city?.subLookupAr || '',
      cityEn: this.gatheringDetails?.city?.subLookupEn || '',
      locationAr: this.gatheringDetails?.location?.nameAr || '',
      locationEn: this.gatheringDetails?.location?.nameEn || '',
      countPepole: this.gatheringDetails.amountOfRentedArea || 0,
      fKServiceId: this.gatheringDetails.service.id,
      parentRequestNumber: this.gatheringDetails.requestNumber || '',
      requestFees: SERVICE_FEES_ENUM.GATHERING,
    };

    // داتا الإلغاء (في حالة update)
    this.cancellationDetails =
      this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];

    // داتا الـ draft (لو عندك resolver للـ draft)
    this.draftDetails = this.route.snapshot.data['draftDetails'];
  }

  // =========================
  // 3) تهيئة الفورم من الـ Parent مرة واحدة فقط
  // =========================
  private initFormInitialValuesFromParent(): void {
    if (!this.form) {
      return;
    }

    // لو تم عمل initialization قبل كده، لا تعيد patching
    if ((this.form as any)._cancelRequestDataInitialized) {
      return;
    }

    // --- 3.1 قيم مشتركة من ModelDetails (تنطبق على create / update / draft) ---
    this.form.patchValue({
      parentRequestNumber: this.ModelDetails.parentRequestNumber,
      fKServiceId: this.ModelDetails.fKServiceId,
      shortName: this.ModelDetails.shortName,
      nameAr: this.ModelDetails.nameAr,
      nameEn: this.ModelDetails.nameEn,
    });

    // --- 3.2 حالة Update: لو عندنا CancellationDetails من الـ resolver ---
    if (this.isUpdate && this.cancellationDetails) {
      this.form.patchValue({
        cancellationReason: this.cancellationDetails.cancellationReason,
        requestNumber: this.cancellationDetails.requestNumber,
        financialFeesApproval: this.cancellationDetails.financialFeesApproval,
        informationCorrectApproval:
          this.cancellationDetails.informationCorrectApproval,
        conditionsAndTermsApproval:
          this.cancellationDetails.conditionsAndTermsApproval,
        attachmentUrl: this.cancellationDetails.attachmentUrl,
      });
    }

    // --- 3.3 حالة Draft: لو عندنا draftDetails من الـ resolver ---
    if (this.isDraft && this.draftDetails?.cancellationGeneralDataModel) {
      this.form.patchValue({
        cancellationReason:
          this.draftDetails.cancellationGeneralDataModel.cancellationReason,
        attachmentUrl:
          this.draftDetails.cancellationGeneralDataModel.attachmentUrl,
      });
    }

    // علّم أن التهيئة تمت بالفعل حتى لا تُعاد عند الرجوع للـ Step
    (this.form as any)._cancelRequestDataInitialized = true;
  }
}
