import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  CancelRequestDataComponent,
  ModelDetails,
} from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';

import { CancellationDetails } from '@shared/models/features/workshop/Cancellation/forms/Cancellation-details';
import { LanguageService } from '@core/services/shared/language.service';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { Lecture } from '@shared/models/features/Lecture/Lecture';
import { LectureDetails } from '@shared/models/features/Lecture/lectureDetails';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-lecture-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './lecture-cancel-request-data.component.html',
  styleUrl: './lecture-cancel-request-data.component.scss',
})
export class LectureCancelRequestDataComponent implements OnInit, FormWizardStepComponent {
  // ======== يحقن ActivatedRoute لقراءة الـ resolvers ========
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  // ======== واجهة الـ Stepper ========
  // الـ Stepper الخارجي (FormWizard) عادة بيضخ الفورم والـ stepper instance
  form!: FormGroup;
  stepper!: StepperApi;

  // ======== داتا الورشة والـ ModelDetails ========
  lectureDetails!: LectureDetails;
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

    // 2) تحميل داتا الـ resolvers (workshopDetails + CancellationDetails + draftDetails)
    this.initRouteData();

    // 3) تهيئة الفورم لأول مرة فقط
    this.initFormInitialValuesFromParent();
    console.log(this.lectureDetails);
  }

  // =========================
  // 1) تحديد نوع الـ Route
  // =========================
  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';

    // مثال: lecture/:id/cancellation/create أو lecture/:id/cancellation/update/:id
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    this.isDraft = path.includes('draft'); // لو عندك مسار draft
  }

  // =========================
  // 2) قراءة داتا الـ resolvers
  // =========================

 private getCountPeople(details = this.lectureDetails): number {
    const local = Number(details?.meetingRequestCategoryAndAddressModel?.localAttendeesNumber ?? 0);
    const international = Number(
      details?.meetingRequestCategoryAndAddressModel?.internationalAttendeesNumber ?? 0
    );

    return local + international || 0;
  }

  private initRouteData(): void {
    // داتا lecture الأساسية

    this.lectureDetails = this.route.snapshot.data['lectureDetails'].lecture as LectureDetails;

    console.log('this.lectureDetails',this.lectureDetails);

    // تجهيز ModelDetails المشتركة التي تستخدم في العرض فقط
    this.ModelDetails = {
      nameAr: this.lectureDetails?.meetingRequestDataModel.nameAr || '',
      nameEn: this.lectureDetails?.meetingRequestDataModel.nameEn || '',
      shortName: this.lectureDetails?.meetingRequestDataModel?.shortName || '',
      lectureDate: this.lectureDetails.lectureDate || null,
      issueDateGregorian:
        this.lectureDetails?.meetingRequestDetails?.issueDateGregorian || undefined,
      dueDateGregorian: undefined,
      cityAr: this.lectureDetails?.meetingRequestDetails?.city?.subLookupAr || '',
      cityEn: this.lectureDetails?.meetingRequestDetails?.city?.subLookupEn || '',
      locationAr: this.lectureDetails?.meetingRequestDetails?.region?.lookupAr || '',
      locationEn: this.lectureDetails?.meetingRequestDetails?.region?.lookupEn || '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.lectureDetails.applicationInboxRequest.fkServiceId,
      parentRequestNumber: this.lectureDetails.requestNumber || '',
      requestFees: SERVICE_FEES_ENUM.LECTURE,
    };
    console.log(this.ModelDetails);

    // داتا الإلغاء (في حالة update)
    this.cancellationDetails = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];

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
        informationCorrectApproval: this.cancellationDetails.informationCorrectApproval,
        conditionsAndTermsApproval: this.cancellationDetails.conditionsAndTermsApproval,
        attachmentUrl: this.cancellationDetails.attachmentUrl,
      });
    }

    // --- 3.3 حالة Draft: لو عندنا draftDetails من الـ resolver ---
    if (this.isDraft && this.draftDetails?.cancellationGeneralDataModel) {
      this.form.patchValue({
        cancellationReason: this.draftDetails.cancellationGeneralDataModel.cancellationReason,
        attachmentUrl: this.draftDetails.cancellationGeneralDataModel.attachmentUrl,
      });
    }

    // علّم أن التهيئة تمت بالفعل حتى لا تُعاد عند الرجوع للـ Step
    (this.form as any)._cancelRequestDataInitialized = true;
  }
}
