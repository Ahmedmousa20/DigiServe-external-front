import { Commercial } from '../../../../../../../shared/models/features/exhibition/commercial/commercial';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-commercial-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './accompanying-commercial-cancel-request-summary.component.html',
  styleUrl: './accompanying-commercial-cancel-request-summary.component.scss',
})
export class AccompanyingCommercialCancelRequestSummaryComponent
  implements OnInit, FormWizardStepComponent
{
  private route = inject(ActivatedRoute);
  accompanyingCommercialDetails!: SummitPreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.accompanyingCommercialDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    this.accompanyingCommercialDetails = this.route.snapshot.data[
      'accompanyingCommercialDetails'
    ] as SummitPreview;
    console.log('accompanyingCommercialDetails', this.accompanyingCommercialDetails);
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
      requestFees: SERVICE_FEES_ENUM.CANCELLATION,
    };
  }
}
