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
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-commercial-cancel-request-data',
  standalone: true,
  imports: [CancelRequestDataComponent],
  templateUrl: './commercial-cancel-request-data.component.html',
  styleUrl: './commercial-cancel-request-data.component.scss',
})
export class CommercialCancelRequestDataComponent implements OnInit, FormWizardStepComponent {

  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  form!: FormGroup;
  stepper!: StepperApi;

  commercialDetails!: CommercialPreview;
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

  private getCountPeople(details = this.commercialDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(
      details?.internationalAttendeesNumber ?? 0
    );

    return local + international || 0;
  }

  private initRouteData(): void {
    debugger
    this.commercialDetails = this.route.snapshot.data['commercialDetails'] as CommercialPreview;

    this.ModelDetails = {
      nameAr: this.commercialDetails?.nameAr || '',
      nameEn: this.commercialDetails?.nameEn || '',
      shortName: this.commercialDetails.shortName || '',
      issueDateGregorian: this.commercialDetails.issueDateGregorian || null,
      dueDateGregorian: this.commercialDetails.dueDateGregorian || null,
      cityAr:this.commercialDetails.cityNameAr || '',
      cityEn:this.commercialDetails.cityNameEn || '',
      locationAr:  this.commercialDetails.locationName || '',
      locationEn:  this.commercialDetails.locationName || '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.commercialDetails.fkServiceId,
      parentRequestNumber: this.commercialDetails.requestNumber || '',
      requestFees: SERVICE_FEES_ENUM.COMMERCIAL,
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
