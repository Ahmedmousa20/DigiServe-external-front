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
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-consumptive-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './consumptive-cancel-request-data.component.html',
  styleUrl: './consumptive-cancel-request-data.component.scss',
})
export class ConsumptiveCancelRequestDataComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  form!: FormGroup;
  stepper!: StepperApi;

  consumptiveDetails!: ConsumptivePreview;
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

  private getCountPeople(details = this.consumptiveDetails): number {
    return details?.attendeesNumber || 0;
  }

  private initRouteData(): void {
    this.consumptiveDetails = this.route.snapshot.data['consumptiveDetails'] as ConsumptivePreview;

    this.ModelDetails = {
      nameAr: this.consumptiveDetails?.nameAr || '',
      nameEn: this.consumptiveDetails?.nameEn || '',
      shortName: this.consumptiveDetails.shortName || '',
      issueDateGregorian: this.consumptiveDetails.issueDateGregorian || null,
      dueDateGregorian: this.consumptiveDetails.dueDateGregorian || null,
      cityAr: this.consumptiveDetails.cityNameAr || '',
      cityEn: this.consumptiveDetails.cityNameEn || '',
      locationAr: this.consumptiveDetails.hostPlaceAr || '',
      locationEn: this.consumptiveDetails.hostPlaceEn || '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.consumptiveDetails.fkServiceId,
      parentRequestNumber: this.consumptiveDetails.requestNumber || '',
      requestFees: SERVICE_FEES_ENUM.COMSUMER_MONTH,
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
