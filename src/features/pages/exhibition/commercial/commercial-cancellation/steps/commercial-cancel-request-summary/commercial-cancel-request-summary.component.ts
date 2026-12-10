import { Commercial } from './../../../../../../../shared/models/features/exhibition/commercial/commercial';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-commercial-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './commercial-cancel-request-summary.component.html',
  styleUrl: './commercial-cancel-request-summary.component.scss',
})
export class CommercialCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  commercialDetails!: CommercialPreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.commercialDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(
      details?.internationalAttendeesNumber ?? 0
    );

    return local + international || 0;
  }

  private initRouteData(): void {
    this.commercialDetails = this.route.snapshot.data['commercialDetails'] as CommercialPreview;
    console.log(this.commercialDetails);
    this.ModelDetails = {
      nameAr: this.commercialDetails?.nameAr || '',
      nameEn: this.commercialDetails?.nameEn || '',
      shortName: this.commercialDetails.shortName || '',
      issueDateGregorian: this.commercialDetails.issueDateGregorian || null,
      dueDateGregorian: this.commercialDetails.dueDateGregorian || null,
      cityAr: this.commercialDetails.cityNameAr || '',
      cityEn: this.commercialDetails.cityNameEn || '',
      locationAr: this.commercialDetails.locationName || '',
      locationEn: this.commercialDetails.locationName || '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.commercialDetails.fkServiceId,
      parentRequestNumber: this.commercialDetails.requestNumber || '',
      requestFees: SERVICE_FEES_ENUM.CANCELLATION,
    };
  }
}
