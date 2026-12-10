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
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';

@Component({
  selector: 'app-accompanying-consumptive-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './accompanying-consumptive-cancel-request-data.component.html',
  styleUrl: './accompanying-consumptive-cancel-request-data.component.scss',
})
export class AccompanyingConsumptiveCancelRequestDataComponent
  implements OnInit, FormWizardStepComponent
{
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  form!: FormGroup;
  stepper!: StepperApi;

  accompanyingConsumptiveDetails!: SummitPreview;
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

  private getCountPeople(details = this.accompanyingConsumptiveDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    debugger;
    this.accompanyingConsumptiveDetails = this.route.snapshot.data[
      'accompanyingConsumptiveDetails'
    ] as SummitPreview;
console.log(this.accompanyingConsumptiveDetails,'xxxxxxxxxxxxx')
    this.ModelDetails = {
      nameAr: this.accompanyingConsumptiveDetails?.nameAr || '',
      nameEn: this.accompanyingConsumptiveDetails?.nameEn || '',
      shortName: this.accompanyingConsumptiveDetails.shortName || '',
      issueDateGregorian: this.accompanyingConsumptiveDetails.issueDateGregorian || null,
      dueDateGregorian: this.accompanyingConsumptiveDetails.dueDateGregorian || null,
      city:
        this.accompanyingConsumptiveDetails.cityNameEn ||
        this.accompanyingConsumptiveDetails.cityNameAr ||
        null,
      location:
        this.accompanyingConsumptiveDetails.regionNameEn ||
        this.accompanyingConsumptiveDetails.regionNameAr ||
        '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.accompanyingConsumptiveDetails.fkServiceId,
      parentRequestNumber: this.accompanyingConsumptiveDetails.requestNumber || '',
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
