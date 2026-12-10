import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
@Component({
  selector: 'app-Consumptive-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './accompanying-consumptive-cancel-request-summary.component.html',
  styleUrl: './accompanying-consumptive-cancel-request-summary.component.scss',
})
export class AccompanyingConsumptiveCancelRequestSummaryComponent
  implements OnInit, FormWizardStepComponent
{
  private route = inject(ActivatedRoute);
  accompanyingConsumptiveDetails!: SummitPreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.accompanyingConsumptiveDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    debugger
    this.accompanyingConsumptiveDetails = this.route.snapshot.data[
      'accompanyingConsumptiveDetails'
    ] as SummitPreview;
    console.log('accompanyingConsumptiveDetails', this.accompanyingConsumptiveDetails);
    this.ModelDetails = {
      nameAr: this.accompanyingConsumptiveDetails?.nameAr || '',
      nameEn: this.accompanyingConsumptiveDetails?.nameEn || '',
      shortName: this.accompanyingConsumptiveDetails.shortName || '',
      issueDateGregorian: this.accompanyingConsumptiveDetails.issueDateGregorian || null,
      dueDateGregorian: this.accompanyingConsumptiveDetails.dueDateGregorian || null,
      cityAr:this.accompanyingConsumptiveDetails.cityNameAr || '',
      cityEn:this.accompanyingConsumptiveDetails.cityNameEn || '',
      locationAr:  this.accompanyingConsumptiveDetails.locationNameAr || '',
      locationEn:  this.accompanyingConsumptiveDetails.locationNameEn || '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.accompanyingConsumptiveDetails.fkServiceId,
      parentRequestNumber: this.accompanyingConsumptiveDetails.requestNumber || '',
    };
  }
}
