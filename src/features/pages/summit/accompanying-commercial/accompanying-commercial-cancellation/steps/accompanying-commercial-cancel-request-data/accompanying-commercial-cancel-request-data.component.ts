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
  selector: 'app-commercial-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './accompanying-commercial-cancel-request-data.component.html',
  styleUrl: './accompanying-commercial-cancel-request-data.component.scss',
})
export class AccompanyingCommercialCancelRequestDataComponent
  implements OnInit, FormWizardStepComponent
{
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  form!: FormGroup;
  stepper!: StepperApi;

  accompanyingCommercialDetails!: SummitPreview;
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

  private getCountPeople(details = this.accompanyingCommercialDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    debugger;
    this.accompanyingCommercialDetails = this.route.snapshot.data[
      'accompanyingCommercialDetails'
    ] as SummitPreview;

    this.ModelDetails = {
      nameAr: this.accompanyingCommercialDetails?.nameAr || '',
      nameEn: this.accompanyingCommercialDetails?.nameEn || '',
      shortName: this.accompanyingCommercialDetails.shortName || '',
      issueDateGregorian: this.accompanyingCommercialDetails.issueDateGregorian || null,
      dueDateGregorian: this.accompanyingCommercialDetails.dueDateGregorian || null,
      cityAr: this.accompanyingCommercialDetails.cityNameAr || '',
      cityEn: this.accompanyingCommercialDetails.cityNameEn || '',
      locationAr: this.accompanyingCommercialDetails.locationNameAr || '',
      locationEn: this.accompanyingCommercialDetails.locationNameEn || '',
      isTemporaryLocation: this.accompanyingCommercialDetails.isLocationCategoryPermenant === false,
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.accompanyingCommercialDetails.fkServiceId,
      parentRequestNumber: this.accompanyingCommercialDetails.requestNumber || '',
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
