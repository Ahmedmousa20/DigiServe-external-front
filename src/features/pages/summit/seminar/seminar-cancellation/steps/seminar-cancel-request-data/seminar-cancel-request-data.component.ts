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
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-seminar-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './seminar-cancel-request-data.component.html',
  styleUrl: './seminar-cancel-request-data.component.scss',
})
export class SeminarCancelRequestDataComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  form!: FormGroup;
  stepper!: StepperApi;

  seminarDetails!: SummitPreview;
  ModelDetails!: ModelDetails;
  isCreate = false;
  isUpdate = false;
  isDraft = false;
  cancellationDetails?: CancellationDetails;
  draftDetails?: any;

  ngOnInit(): void {
    this.initRouteFlags();
    this.initRouteData();

    this.initFormInitialValuesFromParent();
  }

  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    this.isDraft = path.includes('draft');
  }

  private getCountPeople(details = this.seminarDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    debugger;
    this.seminarDetails = this.route.snapshot.data['seminarDetails'] as SummitPreview;

    this.ModelDetails = {
      nameAr: this.seminarDetails?.nameAr || '',
      nameEn: this.seminarDetails?.nameEn || '',
      shortName: this.seminarDetails.shortName || '',
      issueDateGregorian: this.seminarDetails.issueDateGregorian || null,
      dueDateGregorian: this.seminarDetails.dueDateGregorian || null,
      cityAr: this.seminarDetails.cityNameAr || '',
      cityEn: this.seminarDetails.cityNameEn || '',
      locationAr: this.seminarDetails.locationNameAr || '',
      locationEn: this.seminarDetails.locationNameEn || '',
      isTemporaryLocation: this.seminarDetails.isLocationCategoryPermenant === false,
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.seminarDetails.fkServiceId,
      parentRequestNumber: this.seminarDetails.requestNumber || '',
      isLocalEvent: this.seminarDetails?.isLocalEvent,
      requestFees: SERVICE_FEES_ENUM.FORUM_TRADE,
    };
    console.log(this.ModelDetails);

    this.cancellationDetails = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];

    this.draftDetails = this.route.snapshot.data['draftDetails'];
  }

  private initFormInitialValuesFromParent(): void {
    if (!this.form) {
      return;
    }

    if ((this.form as any)._cancelRequestDataInitialized) {
      return;
    }

    this.form.patchValue({
      parentRequestNumber: this.ModelDetails.parentRequestNumber,
      fKServiceId: this.ModelDetails.fKServiceId,
      shortName: this.ModelDetails.shortName,
      nameAr: this.ModelDetails.nameAr,
      nameEn: this.ModelDetails.nameEn,
    });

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

    if (this.isDraft && this.draftDetails?.cancellationGeneralDataModel) {
      this.form.patchValue({
        cancellationReason: this.draftDetails.cancellationGeneralDataModel.cancellationReason,
        attachmentUrl: this.draftDetails.cancellationGeneralDataModel.attachmentUrl,
      });
    }

    (this.form as any)._cancelRequestDataInitialized = true;
  }
}
